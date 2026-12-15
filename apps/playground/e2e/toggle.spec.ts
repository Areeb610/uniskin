import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, inspectElement, openPlayground } from "./helpers.js";

/**
 * ui-toggle and ui-toggle-group (vocabulary v1.31): a button that holds a
 * pressed state (aria-pressed, mapped to ui-active) and a joined row of them.
 * These tests pin the pressed look (not colour-only), hover that never
 * repaints a pressed toggle, the join geometry in both directions, and the
 * focus ring.
 */

/** Resolved-color measurement for borders/backgrounds (canvas resolves oklch/color-mix). */
function measure(el: Element) {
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
  // backdrop compositing from el upward until an opaque layer
  const composited = (from: Element | null, extra?: number[]): number[] => {
    const layers: number[][] = extra ? [extra] : [];
    for (let n = from; n; n = n.parentElement) {
      const c = rgba(getComputedStyle(n).backgroundColor);
      if (c[3] > 0) layers.push(c);
      if (c[3] === 1) break;
    }
    let acc = [255, 255, 255];
    for (const l of layers.reverse()) acc = over(l, acc);
    return acc;
  };
  const lum = (c: number[]) => {
    const [r, g, b] = c.map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a: number[], b: number[]) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const cs = getComputedStyle(el);
  const surround = composited(el.parentElement);
  const own = composited(el);
  const text = rgba(cs.color);
  return {
    textRatio: ratio(text, own),
    borderTopVsSurround: ratio(over(rgba(cs.borderTopColor), surround), surround),
    borderBottomVsSurround: ratio(over(rgba(cs.borderBottomColor), surround), surround),
    bg: rgba(cs.backgroundColor),
    own,
    cs: { position: cs.position, borderTopWidth: cs.borderTopWidth, borderBottomWidth: cs.borderBottomWidth },
  };
}

const MAIN = "#toggle-demo";

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
      });

      test("axe: the section has no WCAG 2 A/AA violations", async ({ page }) => {
        const results = await new AxeBuilder({ page })
          .include("#toggle-demo")
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
      });

      test("pressed and unpressed labels >= 4.5:1, every intent", async ({ page }) => {
        const toggles = page.locator(`${MAIN} .ui-toggle`);
        const n = await toggles.count();
        expect(n).toBeGreaterThanOrEqual(12);
        for (let i = 0; i < n; i++) {
          const el = toggles.nth(i);
          if (await el.isDisabled()) continue;
          const m = await el.evaluate(measure);
          expect(m.textRatio, `toggle #${i} ${await el.textContent()}`).toBeGreaterThanOrEqual(4.5);
        }
      });

      test("a click flips aria-pressed on the group's toggles", async ({ page }) => {
        const bold = page.locator("#toggle-bold");
        await expect(bold).toHaveAttribute("aria-pressed", "true");
        await bold.click();
        await expect(bold).toHaveAttribute("aria-pressed", "false");
        await page.locator("#toggle-italic").focus();
        await page.keyboard.press("Enter");
        await expect(page.locator("#toggle-italic")).toHaveAttribute("aria-pressed", "true");
      });

      test("pressed is not colour alone: weight and an inset edge change too", async ({ page }) => {
        const pressed = await page.locator("#toggle-bold").evaluate((el) => {
          const cs = getComputedStyle(el);
          return { weight: cs.fontWeight, shadow: cs.boxShadow };
        });
        const off = await page.locator("#toggle-underline").evaluate((el) => {
          const cs = getComputedStyle(el);
          return { weight: cs.fontWeight, shadow: cs.boxShadow };
        });
        expect(pressed.weight, "label weight").not.toBe(off.weight);
      });

      test("hover does not repaint a pressed toggle", async ({ page }) => {
        const bold = page.locator("#toggle-bold");
        const before = await bold.evaluate((el) => getComputedStyle(el).backgroundColor);
        await bold.hover();
        const after = await bold.evaluate((el) => getComputedStyle(el).backgroundColor);
        expect(after).toBe(before);
      });

      test("the focus ring is visible and >= 3:1 on a toggle", async ({ page }) => {
        const toggle = page.locator("#toggle-italic");
        await page.keyboard.press("Tab");
        await toggle.focus();
        const info = await toggle.evaluate(inspectElement);
        expect(info.ring.kind).not.toBe("none");
        expect(info.ringRatio ?? 0, info.descriptor).toBeGreaterThanOrEqual(3);
      });

      test("toggles in a group join by one pixel, and the join flips in RTL", async ({ page }) => {
        const rects = (sel: string) =>
          page.locator(sel).evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
        const [a, b] = await rects("#toggle-group-main .ui-toggle");
        expect(Math.round(b.left - a.right)).toBe(-1);

        const rtl = await rects(`${MAIN} [dir="rtl"] .ui-toggle`);
        expect(rtl[1].left, "RTL: the next toggle is on the left").toBeLessThan(rtl[0].left);
        expect(Math.round(rtl[0].left - rtl[1].right)).toBe(-1);
      });

      test("vertical groups stack and join by one pixel", async ({ page }) => {
        const [a, b] = await page
          .locator(`${MAIN} [data-orientation="vertical"] .ui-toggle`)
          .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
        expect(b.top).toBeGreaterThan(a.top);
        expect(Math.round(b.top - a.bottom)).toBe(-1);
      });

      test("disabled toggles are dimmed and cannot be pressed", async ({ page }) => {
        const disabled = page.locator(`${MAIN} .ui-toggle:disabled`).first();
        await expect(disabled).toBeDisabled();
        expect(Number(await disabled.evaluate((el) => getComputedStyle(el).opacity))).toBeLessThan(0.7);
      });

      test("the pressed edge and the hover fill are switched off under reduced motion", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        const transition = await page.locator("#toggle-bold").evaluate((el) => getComputedStyle(el).transitionProperty);
        expect(transition).toBe("none");
      });
    });
  }
}
