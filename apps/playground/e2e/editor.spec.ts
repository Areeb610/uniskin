import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, openPlayground } from "./helpers.js";

/**
 * ui-editor, ui-editor-toolbar, ui-editor-button, ui-editor-separator and
 * ui-editor-content: the frame of a rich-text editor. These tests pin the
 * focus ring on the frame, the pressed command (not colour alone), the invalid
 * and read-only markers on the region, the placeholder and the capped scroll.
 */

/** Resolved-colour contrast of an element's text against its composited backdrop. */
function textContrast(el: Element): number {
  const probe = el.ownerDocument.createElement("canvas");
  probe.width = probe.height = 1;
  const ctx = probe.getContext("2d", { willReadFrequently: true })!;
  const parse = (css: string) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0]!, d[1]!, d[2]!, d[3]! / 255];
  };
  const lum = (c: number[]) => {
    const [r, g, b] = c.slice(0, 3).map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const layers: number[][] = [];
  for (let n: Element | null = el; n; n = n.parentElement) {
    const c = parse(getComputedStyle(n).backgroundColor);
    if (c[3] > 0) layers.push(c);
    if (c[3] === 1) break;
  }
  let bg = [255, 255, 255];
  for (const l of layers.reverse()) bg = [0, 1, 2].map((i) => l[i]! * l[3]! + bg[i]! * (1 - l[3]!));
  const text = parse(getComputedStyle(el).color);
  const a = lum(text);
  const b = lum(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
      });

      test("has no WCAG 2 A/AA violations in the editor examples", async ({ page }) => {
        const results = await new AxeBuilder({ page })
          .include("#editor-demo")
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });

      test("focus within the region lights the frame with a visible ring", async ({ page }) => {
        const frame = page.locator("#editor-default");
        const before = await frame.evaluate((el) => getComputedStyle(el).boxShadow);
        await page.locator("#editor-default-content").focus();
        await expect
          .poll(() => frame.evaluate((el) => getComputedStyle(el).boxShadow))
          .not.toBe(before);
      });

      test("a click flips aria-pressed on the command", async ({ page }) => {
        const italic = page.locator("#editor-default-toolbar [aria-label='Italic']");
        await expect(italic).toHaveAttribute("aria-pressed", "false");
        await italic.click();
        await expect(italic).toHaveAttribute("aria-pressed", "true");
      });

      test("a pressed command is not colour alone: it keeps an inset edge", async ({ page }) => {
        const pressed = await page.locator("#editor-filled [aria-label='Underline']").evaluate((el) => getComputedStyle(el).boxShadow);
        expect(pressed).toContain("inset");
        const off = await page.locator("#editor-filled [aria-label='Italic']").evaluate((el) => getComputedStyle(el).boxShadow);
        expect(off).not.toContain("inset");
      });

      test("pressed and unpressed command labels are at least 4.5:1", async ({ page }) => {
        const icons = page.locator("#editor-filled .ui-editor-button");
        const n = await icons.count();
        expect(n).toBeGreaterThanOrEqual(4);
        for (let i = 0; i < n; i++) {
          const el = icons.nth(i);
          if (await el.isDisabled()) continue;
          const ratio = await el.evaluate(textContrast);
          expect(ratio, `command #${i}`).toBeGreaterThanOrEqual(4.5);
        }
      });

      test("the invalid region marks the frame with the danger boundary", async ({ page }) => {
        const frame = page.locator("#editor-invalid");
        const borders = await frame.evaluate((el) => getComputedStyle(el).borderTopColor);
        const normal = await page.locator("#editor-default").evaluate((el) => getComputedStyle(el).borderTopColor);
        expect(borders).not.toBe(normal);
      });

      test("paragraphs in the capped region keep 4.5:1, including the ones scrolled out of view", async ({ page }) => {
        const paragraphs = page.locator("#editor-long-content > p");
        const count = await paragraphs.count();
        expect(count).toBeGreaterThanOrEqual(6);
        for (let i = 0; i < count; i++) {
          const ratio = await paragraphs.nth(i).evaluate(textContrast);
          expect(ratio, `paragraph ${i + 1}`).toBeGreaterThanOrEqual(4.5);
        }
      });

      test("the empty region shows its placeholder from data-placeholder", async ({ page }) => {
        const content = await page.locator("#editor-default-content").evaluate((el) => getComputedStyle(el, "::before").content);
        expect(content).toContain("Start writing the article");
      });

      test("a long region stops at its maximum height and scrolls", async ({ page }) => {
        const size = await page.locator("#editor-long-content").evaluate((el) => ({
          client: el.clientHeight,
          scroll: el.scrollHeight,
        }));
        expect(size.client).toBeLessThanOrEqual(8 * 16 + 1);
        expect(size.scroll).toBeGreaterThan(size.client);
      });

      test("the toolbar lays out right to left in RTL", async ({ page }) => {
        const dir = await page.locator("#editor-rtl .ui-editor-toolbar").evaluate((el) => getComputedStyle(el).direction);
        expect(dir).toBe("rtl");
      });
    });
  }
}
