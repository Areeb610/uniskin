import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, inspectElement, openPlayground } from "./helpers.js";

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
      });

      test("axe: the section has no violations", async ({ page }) => {
        const results = await new AxeBuilder({ page }).include("#scroll-demo").analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });

      test("is a labelled, focusable, bounded vertical scroll region with a thin themed scrollbar", async ({ page, browserName }) => {
        const area = page.locator("#scroll-plain");
        expect(await area.evaluate((el) => el.tagName)).toBe("DIV");
        await expect(area).toHaveAttribute("role", "region");
        await expect(area).toHaveAttribute("aria-label", /.+/);
        await expect(area).toHaveAttribute("tabindex", "0");

        const metrics = await area.evaluate((el) => {
          const cs = getComputedStyle(el);
          return {
            overflowY: cs.overflowY,
            scrollbarWidth: cs.scrollbarWidth,
            scrollbarColor: cs.scrollbarColor,
            scrollable: el.scrollHeight > el.clientHeight,
            maxHeight: parseFloat(cs.maxHeight),
          };
        });
        expect(metrics.overflowY).toBe("auto");
        /* headless Firefox computes scrollbar-width: none on every element
           (playwright#44228), so the thin value is asserted elsewhere */
        if (browserName !== "firefox") expect(metrics.scrollbarWidth).toBe("thin");
        expect(metrics.scrollbarColor).not.toBe("auto");
        expect(metrics.scrollable).toBe(true);
        expect(metrics.maxHeight).toBeGreaterThan(0);
      });

      test("scrolls from the keyboard once focused and draws a visible focus ring", async ({ page }) => {
        const area = page.locator("#scroll-plain");
        await area.focus();
        // retried: headless focus can lag behind a fresh navigation
        await expect
          .poll(async () => {
            await page.keyboard.press("PageDown");
            return area.evaluate((el) => el.scrollTop);
          })
          .toBeGreaterThan(0);

        const info = await area.evaluate(inspectElement);
        expect(info.ring.kind).not.toBe("none");
        expect(info.ringRatio ?? 0).toBeGreaterThanOrEqual(3);
      });

      test("edge hints are drawn at the scrolling edge only, with logical-safe horizontal hints", async ({ page }) => {
        const hints = page.locator("#scroll-hints");
        const bg = await hints.evaluate((el) => {
          const cs = getComputedStyle(el);
          return { image: cs.backgroundImage, attachment: cs.backgroundAttachment };
        });
        expect(bg.image).toContain("linear-gradient");
        expect(bg.attachment).toContain("local");
        expect(bg.attachment).toContain("scroll");

        const row = page.locator("#scroll-row");
        const rowCs = await row.evaluate((el) => {
          const cs = getComputedStyle(el);
          const kids = [...el.children].map((k) => getComputedStyle(k).flexShrink);
          return { display: cs.display, overflowX: cs.overflowX, overflowY: cs.overflowY, kids, scrollable: el.scrollWidth > el.clientWidth };
        });
        expect(rowCs.display).toBe("flex");
        expect(rowCs.overflowX).toBe("auto");
        expect(rowCs.overflowY).toBe("hidden");
        expect(rowCs.kids.every((v) => v === "0")).toBe(true);
        expect(rowCs.scrollable).toBe(true);
      });

      test("horizontal row scrolls in the document direction, in RTL too", async ({ page }) => {
        const rtl = page.locator("#scroll-rtl");
        expect(await rtl.evaluate((el) => getComputedStyle(el.parentElement!).direction)).toBe("rtl");
        const moved = await rtl.evaluate((el) => {
          el.scrollLeft = -40;
          return el.scrollLeft;
        });
        expect(moved).toBeLessThan(0);
      });

      test("has no transition, so reduced motion has nothing to disable", async ({ page }) => {
        const transition = await page.locator("#scroll-plain").evaluate((el) => getComputedStyle(el).transitionDuration);
        expect(transition).toBe("0s");
      });
    });
  }
}
