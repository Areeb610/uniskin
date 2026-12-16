import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, openPlayground } from "./helpers.js";

/**
 * ui-prose (vocabulary v1.34): typography for rich content. These tests pin the
 * heading scale, the underlined and contrasting links, the measure cap and the
 * RTL direction of the article.
 */

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
      });

      test("has no WCAG 2 A/AA violations in the prose examples", async ({ page }) => {
        const results = await new AxeBuilder({ page })
          .include("#prose-demo")
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });

      test("headings step down in size from h2 to h3 to body text", async ({ page }) => {
        const sizes = await page.locator("#prose-article").evaluate((root) => {
          const px = (sel: string) => parseFloat(getComputedStyle(root.querySelector(sel)!).fontSize);
          return { h2: px("h2"), h3: px("h3"), p: px("p") };
        });
        expect(sizes.h2).toBeGreaterThan(sizes.h3);
        expect(sizes.h3).toBeGreaterThan(sizes.p);
      });

      test("links are underlined and differ from the body text", async ({ page }) => {
        const link = await page.locator("#prose-article a").first().evaluate((el) => ({
          line: getComputedStyle(el).textDecorationLine,
          color: getComputedStyle(el).color,
          body: getComputedStyle(el.closest("p")!).color,
        }));
        expect(link.line).toContain("underline");
        expect(link.color).not.toBe(link.body);
      });

      test("the measure caps the line length", async ({ page }) => {
        const width = await page.locator("#prose-article").evaluate((el) => el.getBoundingClientRect().width);
        const maxInline = await page.locator("#prose-article").evaluate((el) => getComputedStyle(el).maxInlineSize);
        expect(maxInline).not.toBe("none");
        expect(width).toBeLessThanOrEqual(parseFloat(maxInline) + 1);
      });

      test("the right-to-left article keeps its direction", async ({ page }) => {
        const dir = await page.locator("#prose-rtl").evaluate((el) => getComputedStyle(el).direction);
        expect(dir).toBe("rtl");
      });
    });
  }
}
