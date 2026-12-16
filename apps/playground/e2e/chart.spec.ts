import { expect, test } from "@playwright/test";
import { ADAPTERS, MODES, openPlayground } from "./helpers.js";

/**
 * Chart tokens: --ui-chart-1..8, --ui-chart-muted and --ui-chart-grid exist
 * in every skin, and every mark colour holds >= 3:1 against the surface it
 * sits on, in both modes (WCAG 1.4.11 non-text contrast).
 */

const TOKEN_NAMES = [
  "--ui-chart-1",
  "--ui-chart-2",
  "--ui-chart-3",
  "--ui-chart-4",
  "--ui-chart-5",
  "--ui-chart-6",
  "--ui-chart-7",
  "--ui-chart-8",
  "--ui-chart-muted",
  "--ui-chart-grid",
];

/**
 * Runs in the browser: resolves a colour (any syntax, including oklch and
 * color-mix) by painting it on a canvas, then reports its WCAG ratio against
 * the first opaque ancestor background — the surface the mark sits on.
 */
function ratioOf(el: Element, prop = "background-color") {
  const doc = el.ownerDocument;
  const ctx = doc.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const rgba = (css: string): number[] => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000";
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const over = (t: number[], b: number[]) => [0, 1, 2].map((i) => t[i] * t[3] + b[i] * (1 - t[3]));
  let surround = [255, 255, 255];
  const layers: number[][] = [];
  for (let n = el.parentElement; n; n = n.parentElement) {
    const c = rgba(getComputedStyle(n).backgroundColor);
    if (c[3] > 0) layers.push(c);
    if (c[3] === 1) break;
  }
  for (const l of layers.reverse()) surround = over(l, surround);
  const lum = (c: number[]) => {
    const [r, g, b] = c.map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const mark = over(rgba(getComputedStyle(el).getPropertyValue(prop)), surround);
  const [hi, lo] = [lum(mark), lum(surround)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

for (const adapter of ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter} ${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
      });

      test("every chart token resolves on the root", async ({ page }) => {
        const missing = await page.evaluate((names) => {
          const cs = getComputedStyle(document.documentElement);
          return names.filter((name) => !cs.getPropertyValue(name).trim());
        }, TOKEN_NAMES);
        expect(missing).toEqual([]);
      });

      test("the eight series swatches hold 3:1 against the surface", async ({ page }) => {
        const swatches = page.locator("#chart-palette .ui-chart-swatch");
        await expect(swatches).toHaveCount(8);
        for (let i = 0; i < 8; i++) {
          const ratio = await swatches.nth(i).evaluate(ratioOf);
          expect(ratio, `chart-${i + 1} on ${adapter}/${mode}`).toBeGreaterThanOrEqual(3);
        }
      });

      test("the muted series still reads as a mark (>= 3:1)", async ({ page }) => {
        const rect = page.locator("#chart-demo rect").first();
        const ratio = await rect.evaluate(ratioOf, "fill");
        expect(ratio).toBeGreaterThanOrEqual(3);
      });

      test("the legend colours cycle 1..8 across its items", async ({ page }) => {
        const pairs = await page.locator("#chart-palette .ui-chart-legend > span").evaluateAll((items) => {
          /* custom properties report their resolved value — the colour the
             chart token stands for, not the var() text */
          const root = getComputedStyle(items[0]!.ownerDocument.documentElement);
          return items.map((item) => ({
            swatch: getComputedStyle(item.querySelector(".ui-chart-swatch")!).backgroundColor,
            assigned: getComputedStyle(item).getPropertyValue("--ui-chart-c").trim(),
            tokens: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => root.getPropertyValue(`--ui-chart-${n}`).trim()),
          }));
        });
        for (let i = 0; i < 8; i++) {
          expect(pairs[i]!.assigned, `item ${i + 1}`).toBe(pairs[i]!.tokens[i]);
          expect(pairs[i]!.swatch).not.toBe("rgba(0, 0, 0, 0)");
        }
      });

      test("the tooltip is a surfaced element honouring hidden", async ({ page }) => {
        const tip = page.locator("#chart-tooltip");
        const box = await tip.evaluate((el) => ({
          position: getComputedStyle(el).position,
          bg: getComputedStyle(el).backgroundColor,
          border: getComputedStyle(el).borderTopWidth,
        }));
        expect(box.position).toBe("absolute");
        expect(box.bg).not.toBe("rgba(0, 0, 0, 0)");
        expect(box.border).not.toBe("0px");
        await tip.evaluate((el) => el.setAttribute("hidden", ""));
        await expect(tip).toBeHidden();
      });
    });
  }
}
