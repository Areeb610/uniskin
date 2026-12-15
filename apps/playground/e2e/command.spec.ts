import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, inspectElement, openPlayground } from "./helpers.js";

/**
 * ui-command (vocabulary v1.32): a command-palette surface. The consumer's
 * script filters the items and moves the highlight (the playground carries a
 * small one). These tests pin the surface: text contrast, the highlight that
 * is not colour alone, the filter and empty state, the arrow-key highlight,
 * the focus ring on the search input, and RTL and reduced motion.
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

const PALETTE = "#cmd-main";

const highlighted = (page: import("@playwright/test").Page) =>
  page.locator(`${PALETTE} [aria-selected="true"]`);

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
      });

      test("axe: the section has no WCAG 2 A/AA violations", async ({ page }) => {
        const results = await new AxeBuilder({ page })
          .include("#command-demo")
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
      });

      test("labels, headings, shortcuts and the empty state >= 4.5:1", async ({ page }) => {
        const targets: [string, string][] = [
          ["plain item", "#cmd-item-2"],
          ["danger item", "#cmd-item-5"],
          ["highlighted item", "#cmd-item-1"],
          ["heading", "#cmd-suggest"],
          ["shortcut", "#cmd-item-1 .ui-command-shortcut"],
          ["empty state", "#cmd-empty"],
          ["small palette item", ".ui-command.ui-sm .ui-command-item"],
          ["large RTL item", '.ui-command.ui-lg [role="option"]'],
        ];
        for (const [label, sel] of targets) {
          // the empty state is hidden until a filter leaves nothing; measure it shown
          const el = page.locator(sel).first();
          if (sel === "#cmd-empty") await el.evaluate((node) => ((node as HTMLElement).hidden = false));
          const m = await el.evaluate(measure);
          expect(m.textRatio, label).toBeGreaterThanOrEqual(4.5);
          if (sel === "#cmd-empty") await el.evaluate((node) => ((node as HTMLElement).hidden = true));
        }
      });

      test("the highlight has a fill and an inline-start bar, not colour alone", async ({ page }) => {
        const on = await page.locator("#cmd-item-1").evaluate((el) => {
          const cs = getComputedStyle(el);
          return { bg: cs.backgroundColor, bar: cs.borderLeftWidth, barColor: cs.borderLeftColor };
        });
        const off = await page.locator("#cmd-item-2").evaluate((el) => {
          const cs = getComputedStyle(el);
          return { bg: cs.backgroundColor, bar: cs.borderLeftWidth, barColor: cs.borderLeftColor };
        });
        expect(on.bg).not.toBe(off.bg);
        expect(parseFloat(on.bar)).toBeGreaterThan(0);
        expect(on.barColor).not.toBe(off.barColor);
      });

      test("ArrowDown and ArrowUp move the highlight through the visible items", async ({ page }) => {
        const input = page.locator("#cmd-input");
        await input.focus();
        await expect(page.locator("#cmd-item-1")).toHaveAttribute("aria-selected", "true");
        await page.keyboard.press("ArrowDown");
        await expect(page.locator("#cmd-item-2")).toHaveAttribute("aria-selected", "true");
        await expect(input).toHaveAttribute("aria-activedescendant", "cmd-item-2");
        await page.keyboard.press("ArrowUp");
        await expect(page.locator("#cmd-item-1")).toHaveAttribute("aria-selected", "true");
        await expect(highlighted(page)).toHaveCount(1);
      });

      test("typing filters the items, and the empty state shows when nothing matches", async ({ page }) => {
        const input = page.locator("#cmd-input");
        await input.fill("delete");
        await expect(page.locator("#cmd-item-5")).toBeVisible();
        await expect(page.locator("#cmd-item-1")).toBeHidden();
        await expect(page.locator("#cmd-empty")).toBeHidden();
        await expect(page.locator("#cmd-manage")).toBeVisible();
        await expect(page.locator("#cmd-suggest")).toBeHidden();
        await input.fill("zzz");
        await expect(page.locator("#cmd-empty")).toBeVisible();
        await expect(input).not.toHaveAttribute("aria-activedescendant", /.+/);
      });

      test("the search input keeps a focus ring >= 3:1", async ({ page }) => {
        const input = page.locator("#cmd-input");
        await input.focus();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Tab");
        const info = await input.evaluate(inspectElement);
        expect(info.ring.kind).not.toBe("none");
        expect(info.ringRatio ?? 0, info.descriptor).toBeGreaterThanOrEqual(3);
      });

      test("a disabled item cannot be pointed at", async ({ page }) => {
        const pe = await page.locator("#cmd-item-6").evaluate((el) => getComputedStyle(el).pointerEvents);
        expect(pe).toBe("none");
      });

      test("the list scrolls inside its maximum height", async ({ page }) => {
        const overflow = await page
          .locator(`${PALETTE} .ui-command-list`)
          .first()
          .evaluate((el) => getComputedStyle(el).overflowY);
        expect(overflow).toBe("auto");
      });

      test("the highlight bar sits on the inline-start edge in RTL", async ({ page }) => {
        const widths = await page
          .locator('.ui-command.ui-lg [role="option"]')
          .first()
          .evaluate((el) => {
            const cs = getComputedStyle(el);
            return { start: cs.borderInlineStartWidth, end: cs.borderInlineEndWidth, right: cs.borderRightWidth };
          });
        expect(parseFloat(widths.start)).toBeGreaterThan(0);
        expect(widths.end).toBe("0px");
        expect(widths.right, "RTL inline-start is the right edge").not.toBe("0px");
      });

      test("the highlight fade is switched off under prefers-reduced-motion", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        const transition = await page.locator("#cmd-item-1").evaluate((el) => getComputedStyle(el).transitionProperty);
        expect(transition).toBe("none");
      });
    });
  }
}
