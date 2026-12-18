import { expect, test } from "@playwright/test";
import { CORE_ADAPTERS, MODES, inspectElement, openPlayground } from "./helpers.js";

/**
 * ui-sidebar (vocabulary v1.40): a docked app-shell panel with header,
 * groups, labels and footer. These tests pin the column layout, the
 * hairline, end placement, link accent, sizes and RTL.
 */

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
      });

      test("the panel is a full-height column docked to the inline start", async ({ page }) => {
        const sidebar = page.locator("#sidebar-basic");
        const { display, direction, width } = await sidebar.evaluate((el) => ({
          display: getComputedStyle(el).display,
          direction: getComputedStyle(el).flexDirection,
          width: el.getBoundingClientRect().width,
        }));
        expect(display).toBe("flex");
        expect(direction).toBe("column");
        expect(width).toBeGreaterThan(150);
      });

      test("the footer pins to the bottom of the column", async ({ page }) => {
        const { footerBottom, sidebarBottom } = await page.locator("#sidebar-basic").evaluate((el) => {
          const s = el.getBoundingClientRect();
          const f = el.querySelector(".ui-sidebar-footer")!.getBoundingClientRect();
          return { footerBottom: f.bottom, sidebarBottom: s.bottom };
        });
        expect(Math.abs(sidebarBottom - footerBottom)).toBeLessThanOrEqual(1);
      });

      test("the inset sibling takes the remaining width", async ({ page }) => {
        const { sidebarW, insetW } = await page.locator("#sidebar-basic").evaluate((el) => {
          const inset = el.parentElement!.querySelector(".ui-sidebar-inset")!;
          return { sidebarW: el.getBoundingClientRect().width, insetW: inset.getBoundingClientRect().width };
        });
        expect(insetW).toBeGreaterThan(sidebarW);
      });

      test("the current link is marked and readable", async ({ page }) => {
        const link = page.locator("#sidebar-current");
        await expect(link).toHaveAttribute("aria-current", "page");
        const info = await link.evaluate(inspectElement);
        expect(info.textRatio ?? 0).toBeGreaterThanOrEqual(4.5);
      });

      test('data-placement="end" moves the hairline to the other edge', async ({ page }) => {
        const panel = page.locator("#sidebar-end");
        const { end, start } = await panel.evaluate((el) => {
          const cs = getComputedStyle(el);
          return {
            end: parseFloat(cs.borderInlineEndWidth),
            start: parseFloat(cs.borderInlineStartWidth),
          };
        });
        expect(start).toBeGreaterThan(0);
        expect(end).toBe(0);
      });

      test("sizes change the panel width", async ({ page }) => {
        const [sm, lg] = await Promise.all(
          [".ui-sidebar.ui-sm", ".ui-sidebar.ui-lg"].map((sel) =>
            page.locator(`#sidebar-demo ${sel}`).first().evaluate((el) => el.getBoundingClientRect().width),
          ),
        );
        expect(lg).toBeGreaterThan(sm);
      });

      test("link text keeps 4.5:1 contrast in every shown variant", async ({ page }) => {
        const links = page.locator("#sidebar-demo .ui-navbar-link");
        const count = await links.count();
        for (let i = 0; i < count; i++) {
          const info = await links.nth(i).evaluate(inspectElement);
          expect(info.textRatio ?? 0).toBeGreaterThanOrEqual(4.5);
        }
      });

      test("the hairline follows the writing direction in RTL", async ({ page }) => {
        const { left, right } = await page.locator('#sidebar-demo nav[dir="rtl"]').evaluate((el) => {
          const cs = getComputedStyle(el);
          return { left: parseFloat(cs.borderLeftWidth), right: parseFloat(cs.borderRightWidth) };
        });
        // inline-end is the left edge right to left
        expect(left).toBeGreaterThan(0);
        expect(right).toBe(0);
      });
    });
  }
}
