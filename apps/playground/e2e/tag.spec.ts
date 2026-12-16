import { expect, test } from "@playwright/test";
import { CORE_ADAPTERS, MODES, inspectElement, openPlayground } from "./helpers.js";

/**
 * ui-tag and ui-tag-remove (vocabulary v1.34): a removable chip. These tests
 * pin the filled text contrast for every intent, the named remove button and
 * its focus ring, removal, the disabled state and RTL.
 */

const INTENTS = ["primary", "secondary", "success", "warning", "danger", "info", "dark"] as const;

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
      });

      for (const intent of INTENTS) {
        test(`${intent}: filled, outline and soft chips keep text at 4.5:1`, async ({ page }) => {
          const chips = page.locator(`#tag-demo .ui-tag.ui-${intent}`);
          const count = await chips.count();
          expect(count).toBeGreaterThanOrEqual(3);
          for (let i = 0; i < count; i++) {
            const info = await chips.nth(i).evaluate(inspectElement);
            expect(info.textRatio ?? 0).toBeGreaterThanOrEqual(4.5);
          }
        });
      }

      test("the remove control is a named button with a visible focus ring", async ({ page }) => {
        const remove = page.locator("#tag-demo .ui-tag.ui-primary .ui-tag-remove").first();
        await expect(remove).toHaveAttribute("aria-label", /^Remove /);
        await remove.focus();
        const info = await remove.evaluate(inspectElement);
        expect(info.ring.kind).not.toBe("none");
        expect(info.ringRatio ?? 0).toBeGreaterThanOrEqual(3);
      });

      test("activating the remove control takes the chip out", async ({ page }) => {
        const chip = page.locator("#tag-demo .ui-tag.ui-primary").first();
        const before = await page.locator("#tag-demo .ui-tag").count();
        await chip.locator(".ui-tag-remove").click();
        await expect(page.locator("#tag-demo .ui-tag")).toHaveCount(before - 1);
      });

      test("a disabled chip ignores pointer input", async ({ page }) => {
        const pointer = await page.locator("#tag-demo .ui-tag.ui-disabled").evaluate((el) => getComputedStyle(el).pointerEvents);
        expect(pointer).toBe("none");
      });

      test("the chip reads right to left", async ({ page }) => {
        const direction = await page.locator('#tag-demo [dir="rtl"]').first().evaluate((el) => getComputedStyle(el).direction);
        expect(direction).toBe("rtl");
      });
    });
  }
}
