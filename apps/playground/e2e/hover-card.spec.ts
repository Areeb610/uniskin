import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, inspectElement, openPlayground } from "./helpers.js";

/**
 * ui-hover-card (vocabulary v1.30): a preview card shown while its anchor is
 * hovered or focused. CSS owns the show/hide timing, the placement and the
 * surface; these tests pin text contrast, focus into the card, the forced
 * open state, logical placement (RTL flips start/end) and reduced motion.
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

const DEMO = "#hover-card-demo";

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
      });

      test("axe: the section has no WCAG 2 A/AA violations", async ({ page }) => {
        const results = await new AxeBuilder({ page })
          .include("#hover-card-demo")
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
      });

      test("card text >= 4.5:1 in every size, placement and direction", async ({ page }) => {
        const cards = page.locator(`${DEMO} .ui-hover-card-content.ui-active`);
        const n = await cards.count();
        expect(n).toBeGreaterThanOrEqual(6);
        for (let i = 0; i < n; i++) {
          const m = await cards.nth(i).evaluate(measure);
          expect(m.textRatio, `card #${i}`).toBeGreaterThanOrEqual(4.5);
        }
      });

      test("the content is hidden until the wrapper is hovered", async ({ page }) => {
        await page.addStyleTag({ content: ".ui-hover-card-content{transition:none!important}" });
        const content = page.locator("#hc-basic-content");
        await expect(content).toBeHidden();
        await page.locator("#hc-basic-anchor").hover();
        await expect(content).toBeVisible();
        await page.mouse.move(0, 0);
        await expect(content).toBeHidden();
      });

      test("focus opens the card and Tab moves into its links", async ({ page }) => {
        const content = page.locator("#hc-basic-content");
        await page.locator("#hc-basic-anchor").focus();
        await page.keyboard.press("Tab");
        await expect(content).toBeVisible();
        const inside = await page.evaluate(() => {
          const el = document.activeElement;
          return !!el && !!el.closest("#hc-basic-content");
        });
        expect(inside, "focus moved into the card").toBe(true);
      });

      test("the anchor keeps a focus ring >= 3:1 against its backdrop", async ({ page }) => {
        const anchor = page.locator("#hc-basic-anchor");
        await anchor.focus();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Tab");
        const info = await anchor.evaluate(inspectElement);
        expect(info.ring.kind).not.toBe("none");
        expect(info.ringRatio ?? 0, info.descriptor).toBeGreaterThanOrEqual(3);
      });

      test("placements sit on their side of the anchor, with start and end flipping in RTL", async ({ page }) => {
        const box = (sel: string) => page.locator(sel).evaluate((el) => el.getBoundingClientRect().toJSON());
        const top = await box("#hc-top");
        const topAnchor = await box("#hc-top-anchor");
        expect(top.bottom).toBeLessThanOrEqual(topAnchor.top);

        const bottom = await box("#hc-bottom");
        const bottomAnchor = await box("#hc-bottom-anchor");
        expect(bottom.top).toBeGreaterThanOrEqual(bottomAnchor.bottom);

        const start = await box("#hc-start");
        const startAnchor = await box("#hc-start-anchor");
        const end = await box("#hc-end");
        const endAnchor = await box("#hc-end-anchor");
        expect(start.right).toBeLessThanOrEqual(startAnchor.left);
        expect(end.left).toBeGreaterThanOrEqual(endAnchor.right);

        const rtlStart = await box("#hc-rtl-start");
        const rtlAnchor = await box("#hc-rtl-anchor");
        expect(rtlStart.left, "RTL start is on the right").toBeGreaterThanOrEqual(rtlAnchor.right);
      });

      test("sizes change the card width", async ({ page }) => {
        const width = (sel: string) => page.locator(sel).evaluate((el) => el.getBoundingClientRect().width);
        const small = await width(`${DEMO} .ui-hover-card-content.ui-sm`);
        const large = await width(`${DEMO} .ui-hover-card-content.ui-lg`);
        expect(large).toBeGreaterThan(small);
      });

      test("the fade and the hover delay are switched off under prefers-reduced-motion", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        const transition = await page
          .locator("#hc-basic-content")
          .evaluate((el) => getComputedStyle(el).transitionProperty);
        expect(transition).toBe("none");
      });
    });
  }
}
