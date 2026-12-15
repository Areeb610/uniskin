import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, inspectElement, openPlayground } from "./helpers.js";

/**
 * ui-collapsible (vocabulary v1.29): one show/hide region on a native
 * <details> or on a trigger <button aria-expanded> with a hidden panel.
 * The browser (or the consumer's script) owns open/close; these tests pin
 * what Uniskin adds: text >= 4.5:1 closed and open, the chevron, the focus
 * ring, the hidden panel and reduced motion.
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

const MAIN = "#collapsible-demo";

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
      });

      test("axe: the section has no WCAG 2 A/AA violations", async ({ page }) => {
        const results = await new AxeBuilder({ page })
          .include("#collapsible-demo")
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
      });

      test("trigger and panel text >= 4.5:1, open and closed, native and button", async ({ page }) => {
        const targets: [string, string][] = [
          ["native open trigger", `${MAIN} #collapsible-native > .ui-collapsible-trigger`],
          ["native closed trigger", `${MAIN} #collapsible-native-closed > .ui-collapsible-trigger`],
          ["button trigger", `${MAIN} #collapsible-button-trigger`],
          ["open panel", `${MAIN} #collapsible-native > .ui-collapsible-panel`],
          ["primary open trigger", `${MAIN} #collapsible-primary > .ui-collapsible-trigger`],
          ["success open trigger", `${MAIN} #collapsible-success > .ui-collapsible-trigger`],
          ["danger closed trigger", `${MAIN} #collapsible-danger > .ui-collapsible-trigger`],
          ["rtl open trigger", `${MAIN} #collapsible-rtl > .ui-collapsible-trigger`],
        ];
        for (const [label, sel] of targets) {
          const m = await page.locator(sel).first().evaluate(measure);
          expect(m.textRatio, label).toBeGreaterThanOrEqual(4.5);
        }
      });

      test("the trigger keeps a focus ring >= 3:1 against its backdrop", async ({ page }) => {
        const trigger = page.locator(`${MAIN} #collapsible-button-trigger`);
        await page.keyboard.press("Tab");
        await trigger.focus();
        const info = await trigger.evaluate(inspectElement);
        expect(info.ring.kind).not.toBe("none");
        expect(info.ringRatio ?? 0, info.descriptor).toBeGreaterThanOrEqual(3);
      });

      test("Enter and Space toggle the native details", async ({ page }) => {
        const item = page.locator(`${MAIN} #collapsible-native-closed`);
        await expect(item).not.toHaveAttribute("open", "");
        await item.locator("summary").focus();
        await page.keyboard.press("Enter");
        await expect(item).toHaveAttribute("open", "");
        await page.keyboard.press("Space");
        await expect(item).not.toHaveAttribute("open", "");
      });

      test("a button trigger toggles aria-expanded and shows its panel", async ({ page }) => {
        const trigger = page.locator(`${MAIN} #collapsible-button-trigger`);
        const panel = page.locator(`${MAIN} #collapsible-button-panel`);
        await expect(panel).toBeHidden();
        await trigger.focus();
        await page.keyboard.press("Enter");
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        await expect(panel).toBeVisible();
        await page.keyboard.press("Space");
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(panel).toBeHidden();
      });

      test("the chevron is drawn and turns when open", async ({ page }) => {
        const info = async (sel: string) =>
          page.locator(sel).first().evaluate((el) => {
            const a = getComputedStyle(el, "::after");
            return { content: a.content, transform: a.transform };
          });
        const closed = await info(`${MAIN} #collapsible-native-closed > .ui-collapsible-trigger`);
        const open = await info(`${MAIN} #collapsible-native > .ui-collapsible-trigger`);
        expect(closed.content).not.toBe("none");
        expect(closed.transform).not.toBe("none");
        expect(open.transform).not.toBe(closed.transform);
      });

      test("the native marker is hidden", async ({ page }) => {
        const style = await page
          .locator(`${MAIN} #collapsible-native .ui-collapsible-trigger`)
          .evaluate((el) => getComputedStyle(el).listStyleType);
        expect(style).toBe("none");
      });

      test("the panel reveal is switched off under prefers-reduced-motion", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        const name = await page
          .locator(`${MAIN} #collapsible-native > .ui-collapsible-panel`)
          .evaluate((el) => getComputedStyle(el).animationName);
        expect(name).toBe("none");
      });
    });
  }
}
