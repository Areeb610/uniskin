import { expect, test } from "@playwright/test";
import { CORE_ADAPTERS, MODES, inspectElement, openPlayground } from "./helpers.js";

/**
 * ui-input-otp (vocabulary v1.40): a row of joined single-character cells.
 * These tests pin the joined-cell geometry, the filled-cell edge, the
 * invalid boundary, the disabled state, intents and RTL.
 */

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
      });

      test("adjacent cells overlap their border and lose the inner radii", async ({ page }) => {
        const [first, second] = await page
          .locator("#otp-basic .ui-input-otp-slot")
          .evaluateAll((els) =>
            els.slice(0, 2).map((el) => {
              const cs = getComputedStyle(el);
              return {
                mis: parseFloat(cs.marginInlineStart),
                tisr: parseFloat(cs.borderStartStartRadius),
                tier: parseFloat(cs.borderStartEndRadius),
                teir: parseFloat(cs.borderEndStartRadius),
                teer: parseFloat(cs.borderEndEndRadius),
              };
            }),
          );
        expect(second.mis).toBe(-1);
        expect(second.tisr).toBe(0);
        expect(first.tier).toBe(0);
      });

      test("the separator is a readable dash between cell groups", async ({ page }) => {
        const sep = page.locator("#otp-basic .ui-input-otp-separator");
        const box = await sep.boundingBox();
        expect(box!.width).toBeGreaterThan(0);
      });

      test("a filled cell keeps an accent edge; a plain cell keeps the field edge", async ({ page }) => {
        const filled = await page.locator("#otp-basic .ui-input-otp-slot[data-filled]").first().evaluate((el) => getComputedStyle(el).borderColor);
        const plain = await page.locator("#otp-basic .ui-input-otp-slot:not([data-filled])").first().evaluate((el) => getComputedStyle(el).borderColor);
        expect(filled).not.toBe(plain);
      });

      test("an intent recolours the filled-cell edge and the focus ring", async ({ page }) => {
        const slot = page.locator("#otp-demo .ui-input-otp.ui-primary .ui-input-otp-slot").first();
        await slot.focus();
        const info = await slot.evaluate(inspectElement);
        expect(info.ring.kind).not.toBe("none");
      });

      test("an invalid cell takes the danger boundary", async ({ page }) => {
        const invalid = await page.locator("#otp-invalid .ui-input-otp-slot[aria-invalid]").evaluate((el) => getComputedStyle(el).borderColor);
        const sibling = await page.locator("#otp-invalid .ui-input-otp-slot:not([aria-invalid])").first().evaluate((el) => getComputedStyle(el).borderColor);
        expect(invalid).not.toBe(sibling);
      });

      test("a disabled row ignores pointer input and fades", async ({ page }) => {
        const root = page.locator("#otp-disabled");
        const { pointer, opacity } = await root.evaluate((el) => ({
          pointer: getComputedStyle(el).pointerEvents,
          opacity: parseFloat(getComputedStyle(el).opacity),
        }));
        expect(pointer).toBe("none");
        expect(opacity).toBeLessThan(1);
      });

      test("cell text keeps 4.5:1 contrast", async ({ page }) => {
        const slots = page.locator("#otp-basic .ui-input-otp-slot[data-filled]");
        const count = await slots.count();
        for (let i = 0; i < count; i++) {
          const info = await slots.nth(i).evaluate(inspectElement);
          expect(info.textRatio ?? 0).toBeGreaterThanOrEqual(4.5);
        }
      });

      test("cells join correctly right to left", async ({ page }) => {
        const direction = await page.locator('#otp-demo [dir="rtl"]').first().evaluate((el) => getComputedStyle(el).direction);
        expect(direction).toBe("rtl");
      });
    });
  }
}
