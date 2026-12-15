import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, openPlayground } from "./helpers.js";

/**
 * ui-dropzone (vocabulary v1.33): the native input fills the region, so it is
 * the focus target; drag-over, invalid and disabled states, and the file list.
 */
for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
      });

      test("has no axe violations in the dropzone examples", async ({ page }) => {
        const results = await new AxeBuilder({ page }).include("#dropzone-demo").analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });

      test("the file input covers the region and takes focus with a visible ring", async ({ page }) => {
        const covers = await page.locator("#dropzone-basic").evaluate((zone) => {
          const input = zone.querySelector(".ui-dropzone-input")!.getBoundingClientRect();
          return Math.abs(input.width - zone.clientWidth) < 1 && Math.abs(input.height - zone.clientHeight) < 1;
        });
        expect(covers).toBe(true);
        await page.locator("#dropzone-basic-input").focus();
        const info = await page.locator("#dropzone-basic-input").evaluate((el) => {
          const cs = getComputedStyle(el);
          return { outline: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0 && cs.outlineColor !== "rgba(0, 0, 0, 0)", shadow: cs.boxShadow !== "none" };
        });
        
        expect(info.outline || info.shadow).toBe(true);
      });

      test("the dashed boundary is at least 3:1 against the surface", async ({ page }) => {
        const ratio = await page.locator("#dropzone-basic").evaluate((el) => {
          const probe = document.createElement("canvas");
          probe.width = probe.height = 1;
          const ctx = probe.getContext("2d", { willReadFrequently: true })!;
          const parse = (css: string) => {
            ctx.clearRect(0, 0, 1, 1);
            ctx.fillStyle = css;
            ctx.fillRect(0, 0, 1, 1);
            return Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3));
          };
          const lum = (rgb: number[]) => {
            const f = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : Math.pow((v / 255 + 0.055) / 1.055, 2.4));
            return 0.2126 * f(rgb[0]!) + 0.7152 * f(rgb[1]!) + 0.0722 * f(rgb[2]!);
          };
          const border = parse(getComputedStyle(el).borderTopColor);
          let bg = getComputedStyle(el).backgroundColor;
          for (let n: Element | null = el; n && bg.endsWith(", 0)"); n = n.parentElement) bg = getComputedStyle(n).backgroundColor;
          const backdrop = parse(bg.endsWith(", 0)") ? getComputedStyle(document.body).backgroundColor : bg);
          const a = lum(border);
          const b = lum(backdrop);
          return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        });
        expect(ratio).toBeGreaterThanOrEqual(3);
      });

      test("the drag-over state is drawn from data-dragging", async ({ page }) => {
        const dragging = await page.locator("#dropzone-primary-soft").evaluate((el) => getComputedStyle(el).backgroundColor);
        const resting = await page.locator("#dropzone-basic").evaluate((el) => getComputedStyle(el).backgroundColor);
        expect(dragging).not.toBe(resting);
      });

      test("aria-invalid draws the danger boundary on the zone", async ({ page }) => {
        const border = await page.locator("#dropzone-invalid").evaluate((el) => getComputedStyle(el).borderTopColor);
        const resting = await page.locator("#dropzone-basic").evaluate((el) => getComputedStyle(el).borderTopColor);
        expect(border).not.toBe(resting);
      });

      test("a disabled input dims the zone and cannot be focused", async ({ page }) => {
        const opacity = await page.locator("#dropzone-disabled").evaluate((el) => getComputedStyle(el).opacity);
        expect(Number(opacity)).toBeLessThan(1);
        expect(await page.locator("#dropzone-disabled input").evaluate((el) => (el as HTMLInputElement).disabled)).toBe(true);
      });
    });
  }
}

test.describe("dropzone motion", () => {
  test("the drag highlight stops transitioning under reduced motion", async ({ page }) => {
    await openPlayground(page, "default", "light");
    await page.emulateMedia({ reducedMotion: "reduce" });
    const duration = await page.locator("#dropzone-basic").evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(duration).toBe("0s");
  });
});
