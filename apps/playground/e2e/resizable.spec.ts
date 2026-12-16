import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, inspectElement, openPlayground } from "./helpers.js";

const MAIN = "#resizable-demo";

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
  const composited = (from: Element | null): number[] => {
    const layers: number[][] = [];
    for (let n = from; n; n = n.parentElement) {
      const c = rgba(getComputedStyle(n).backgroundColor);
      if (c[3] > 0) layers.push(c);
      if (c[3] === 1) break;
    }
    let acc = [255, 255, 255];
    for (const layer of layers.reverse()) acc = over(layer, acc);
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
  const before = getComputedStyle(el, "::before");
  const surround = composited(el.parentElement);
  const own = composited(el);
  return {
    textRatio: ratio(rgba(cs.color), own),
    gripRatio: ratio(rgba(cs.color), surround),
    lineRatio: ratio(over(rgba(before.backgroundColor), surround), surround),
    /* CSSStyleDeclaration does not serialise across evaluate in WebKit — read the
       properties inside the page */
    line: { width: before.width, height: before.height, backgroundColor: before.backgroundColor },
    cs: { cursor: cs.cursor },
  };
}

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
      });

      test("axe: the section has no WCAG 2 A/AA violations", async ({ page }) => {
        const results = await new AxeBuilder({ page })
          .include(MAIN)
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
      });

      test("panel text and the grip stay legible on each surface", async ({ page }) => {
        for (const sel of [
          "#resizable-horizontal-left",
          "#resizable-vertical-handle",
          "#resizable-grip-handle",
          "#resizable-dark-handle",
        ]) {
          const m = await page.locator(sel).evaluate(measure);
          expect(m.textRatio, `${sel} text`).toBeGreaterThanOrEqual(4.5);
          expect(m.gripRatio, `${sel} grip`).toBeGreaterThanOrEqual(3);
        }
      });

      test("the line is 1px, meets 3:1, and sits in a hit area of at least 24px", async ({ page }) => {
        const horizontal = page.locator("#resizable-horizontal-handle");
        const vertical = page.locator("#resizable-vertical-handle");
        const h = await horizontal.evaluate(measure);
        const v = await vertical.evaluate(measure);
        expect(parseFloat(h.line.width)).toBeCloseTo(1, 1);
        expect(parseFloat(v.line.height)).toBeCloseTo(1, 1);
        expect(h.lineRatio).toBeGreaterThanOrEqual(3);
        expect(v.lineRatio).toBeGreaterThanOrEqual(3);
        const hb = await horizontal.boundingBox();
        const vb = await vertical.boundingBox();
        expect(hb!.width).toBeGreaterThanOrEqual(24);
        expect(vb!.height).toBeGreaterThanOrEqual(24);
        expect(h.cs.cursor).toBe("col-resize");
        expect(v.cs.cursor).toBe("row-resize");
      });

      test("hover and dragging repaint the line without changing its thickness", async ({ page }) => {
        const grip = page.locator("#resizable-grip-handle");
        const drag = page.locator("#resizable-drag-handle");
        const before = await grip.evaluate(measure);
        await grip.hover();
        const hovered = await grip.evaluate(measure);
        const dragging = await drag.evaluate(measure);
        expect(hovered.line.backgroundColor).not.toBe(before.line.backgroundColor);
        expect(dragging.line.backgroundColor).not.toBe(before.line.backgroundColor);
        expect(parseFloat(dragging.line.width)).toBeCloseTo(1, 1);
        expect(dragging.gripRatio).toBeGreaterThanOrEqual(3);
      });

      test("the focus ring is visible and at least 3:1", async ({ page }) => {
        const handle = page.locator("#resizable-horizontal-handle");
        await page.keyboard.press("Tab");
        await handle.focus();
        const info = await handle.evaluate(inspectElement);
        expect(info.ring.kind).not.toBe("none");
        expect(info.ringRatio ?? 0, info.descriptor).toBeGreaterThanOrEqual(3);
      });

      test("min and max hooks bound the panel on the active axis", async ({ page }) => {
        const horizontal = await page.locator("#resizable-horizontal-left").evaluate((el) => {
          const cs = getComputedStyle(el);
          return { minInlineSize: cs.minInlineSize, maxInlineSize: cs.maxInlineSize };
        });
        const vertical = await page.locator("#resizable-vertical > .ui-resizable-panel").first().evaluate((el) => {
          const cs = getComputedStyle(el);
          return { minBlockSize: cs.minBlockSize };
        });
        expect(parseFloat(horizontal.minInlineSize)).toBeGreaterThanOrEqual(112);
        expect(parseFloat(horizontal.maxInlineSize)).toBeGreaterThan(112);
        expect(parseFloat(vertical.minBlockSize)).toBeGreaterThanOrEqual(64);
      });

      test("the group nests, mirrors in RTL and keeps a dark surface", async ({ page }) => {
        const nested = page.locator("#resizable-nested-inner");
        await expect(nested).toHaveCSS("flex-direction", "column");
        const rtl = page.locator("#resizable-rtl");
        const boxes = await rtl.locator(":scope > .ui-resizable-panel").evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect().left),
        );
        expect(boxes[0]).toBeGreaterThan(boxes[1]);
        const darkPanel = await page.locator("#resizable-dark > .ui-resizable-panel").first().evaluate(measure);
        const darkHandle = await page.locator("#resizable-dark-handle").evaluate(measure);
        expect(darkPanel.textRatio).toBeGreaterThanOrEqual(4.5);
        expect(darkHandle.lineRatio).toBeGreaterThanOrEqual(3);
      });

      test("the handle transition is switched off under reduced motion", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        const transition = await page
          .locator("#resizable-horizontal-handle")
          .evaluate((el) => getComputedStyle(el).transition);
        expect(transition).toMatch(/^(none|all 0s)/);
      });
    });
  }
}
