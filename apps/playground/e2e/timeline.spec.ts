import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, openPlayground } from "./helpers.js";

/**
 * ui-timeline (vocabulary v1.32): vertical, alternate, horizontal and RTL
 * layouts, connectors, and intent-coloured markers.
 */
for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
      });

      test("has no axe violations in the timeline examples", async ({ page }) => {
        const results = await new AxeBuilder({ page }).include("#timeline-demo").analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });

      test("markers are coloured by intent and decorative", async ({ page }) => {
        const colours = await page.locator("#timeline-basic .ui-timeline-marker").evaluateAll((els) =>
          els.map((el) => getComputedStyle(el).backgroundColor),
        );
        expect(new Set(colours).size).toBeGreaterThan(1);
        expect(await page.locator("#timeline-basic .ui-timeline-marker").first().getAttribute("aria-hidden")).toBe("true");
      });

      test("the connector runs under every marker except the last", async ({ page }) => {
        const counts = await page.locator("#timeline-basic .ui-timeline-item").evaluateAll((els) =>
          els.map((el) => getComputedStyle(el, "::before").display),
        );
        expect(counts.slice(0, -1).every((d) => d !== "none")).toBe(true);
        expect(counts.at(-1)).toBe("none");
      });

      test("alternate layout puts odd and even content on opposite sides", async ({ page }) => {
        const columns = await page.locator("#timeline-alternate .ui-timeline-content").evaluateAll((els) =>
          els.map((el) => {
            const rect = el.getBoundingClientRect();
            const parent = el.parentElement!.getBoundingClientRect();
            return { x: Math.round(rect.left - parent.left) < Math.round(parent.width / 2) ? "start" : "end" };
          }),
        );
        expect(columns.map((c) => c.x)).toEqual(["start", "end", "start"]);
      });

      test("horizontal layout places items side by side", async ({ page }) => {
        const tops = await page.locator("#timeline-horizontal .ui-timeline-item").evaluateAll((els) =>
          els.map((el) => Math.round(el.getBoundingClientRect().top)),
        );
        expect(new Set(tops).size).toBe(1);
        const lefts = await page.locator("#timeline-horizontal .ui-timeline-item").evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect().left),
        );
        expect(lefts[1]!).toBeGreaterThan(lefts[0]!);
      });

      test("the reduced-motion preference leaves no transitions", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        const duration = await page.locator("#timeline-basic .ui-timeline-marker").first().evaluate((el) => getComputedStyle(el).transitionDuration);
        expect(duration).toBe("0s");
      });
    });
  }
}

test.describe("timeline direction", () => {
  test("RTL mirrors the marker to the inline-end side", async ({ page }) => {
    await openPlayground(page, "default", "light");
    const rtl = await page.locator("#timeline-rtl").evaluate((el) => {
      const marker = el.querySelector(".ui-timeline-marker")!.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      return { onRight: marker.left > box.left + box.width / 2 };
    });
    expect(rtl.onRight).toBe(true);
  });
});
