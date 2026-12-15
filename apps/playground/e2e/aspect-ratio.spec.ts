import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, openPlayground } from "./helpers.js";

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
      });

      test("axe: the section has no violations", async ({ page }) => {
        const results = await new AxeBuilder({ page }).include("#aspect-demo").analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });

      test("holds 16 / 9 by default and the ratio set by the hook", async ({ page }) => {
        const ratio = async (id: string) =>
          page.locator(`#${id}`).evaluate((el) => {
            const r = el.getBoundingClientRect();
            return r.width / r.height;
          });
        expect(await ratio("ar-default")).toBeCloseTo(16 / 9, 2);
        expect(await ratio("ar-square")).toBeCloseTo(1, 2);
        expect(await ratio("ar-wh")).toBeCloseTo(4 / 3, 2);
        expect(await ratio("ar-rtl")).toBeCloseTo(4 / 3, 2);
      });

      test("fills its box with media children and crops or contains them by data-fit", async ({ page }) => {
        const cover = await page.locator("#ar-cover-img").evaluate((img) => {
          const box = img.parentElement!.getBoundingClientRect();
          const r = img.getBoundingClientRect();
          return { fit: getComputedStyle(img).objectFit, position: getComputedStyle(img).position, w: r.width - box.width, h: r.height - box.height };
        });
        expect(cover.fit).toBe("cover");
        expect(cover.position).toBe("absolute");
        expect(Math.abs(cover.w)).toBeLessThanOrEqual(1);
        expect(Math.abs(cover.h)).toBeLessThanOrEqual(1);

        const contain = await page.locator("#ar-contain-img").evaluate((img) => getComputedStyle(img).objectFit);
        expect(contain).toBe("contain");
      });

      test("clips overflow to the rounded box and is not a focus stop", async ({ page }) => {
        const box = page.locator("#ar-cover");
        const cs = await box.evaluate((el) => ({ overflow: getComputedStyle(el).overflow, radius: getComputedStyle(el).borderRadius, tab: el.tabIndex }));
        expect(cs.overflow).toBe("hidden");
        expect(cs.radius).not.toBe("0px");
        expect(cs.tab).toBe(-1);
      });
    });
  }
}
