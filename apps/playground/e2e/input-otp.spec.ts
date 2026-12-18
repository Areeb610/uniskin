import { expect, test } from "@playwright/test";
import { ADAPTERS, CORE_ADAPTERS, MODES, inspectElement, openPlayground } from "./helpers.js";

/**
 * ui-input-otp (vocabulary v1.39): a row of joined single-character cells.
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

      test("an intent recolours the filled-cell edge and keeps the focus ring", async ({ page }) => {
        const edges = await Promise.all(
          ["ui-primary", "ui-success", "ui-danger"].map((intent) =>
            page
              .locator(`#otp-demo .ui-input-otp.${intent} .ui-input-otp-slot[data-filled]`)
              .first()
              .evaluate((el) => getComputedStyle(el).borderColor),
          ),
        );
        expect(new Set(edges).size).toBe(3);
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
        const [first, second] = await page
          .locator('#otp-demo .ui-input-otp[dir="rtl"] .ui-input-otp-slot')
          .evaluateAll((els) =>
            els.slice(0, 2).map((el) => {
              const cs = getComputedStyle(el);
              return {
                left: el.getBoundingClientRect().left,
                topLeft: parseFloat(cs.borderTopLeftRadius),
                topRight: parseFloat(cs.borderTopRightRadius),
                marginRight: parseFloat(cs.marginRight),
              };
            }),
          );
        // the first cell sits on the right and keeps only its right-hand corners
        expect(first.left).toBeGreaterThan(second.left);
        expect(first.topRight).toBeGreaterThan(0);
        expect(first.topLeft).toBe(0);
        expect(second.topRight).toBe(0);
        expect(second.marginRight).toBe(-1);
      });
    });
  }
}

// The size hook is set on the root and read by the cells, so every skin has
// to keep it off the cell itself.
for (const adapter of ADAPTERS) {
  test(`${adapter}: ui-sm and ui-lg resize the square cells`, async ({ page }) => {
    await openPlayground(page, adapter, "light");
    const box = (selector: string) =>
      page
        .locator(`#otp-demo ${selector} .ui-input-otp-slot`)
        .first()
        .evaluate((el) => {
          const r = el.getBoundingClientRect();
          return { width: r.width, height: r.height };
        });
    const [sm, md, lg] = await Promise.all([box(".ui-input-otp.ui-sm"), box("#otp-basic"), box(".ui-input-otp.ui-lg")]);
    expect(sm.width).toBeLessThan(md.width);
    expect(md.width).toBeLessThan(lg.width);
    for (const cell of [sm, md, lg]) expect(cell.height).toBe(cell.width);
  });
}
