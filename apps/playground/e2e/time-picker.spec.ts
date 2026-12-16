import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, openPlayground } from "./helpers.js";

/**
 * ui-time-picker: scrollable spinner columns, their selected and disabled rows,
 * the keyboard model (one tab stop per column), RTL order and the popover frame.
 */
for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
      });

      test("has no axe violations in the time picker examples", async ({ page }) => {
        const results = await new AxeBuilder({ page }).include("#time-picker-demo").analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });

      test("the selected row is drawn and announced, and a disabled row is struck through", async ({ page }) => {
        const state = await page.locator("#time-sm").evaluate((root) => {
          const cs = (el: Element) => getComputedStyle(el);
          const selected = root.querySelector('[aria-selected="true"]')!;
          const disabled = root.querySelector('[aria-disabled="true"]')!;
          const plain = root.querySelector('[aria-selected="false"]:not([aria-disabled])')!;
          return {
            selectedBg: cs(selected).backgroundColor,
            plainBg: cs(plain).backgroundColor,
            disabledDecoration: cs(disabled).textDecorationLine,
            disabledOpacity: Number(cs(disabled).opacity),
          };
        });
        expect(state.selectedBg).not.toBe(state.plainBg);
        expect(state.disabledDecoration).toContain("line-through");
        expect(state.disabledOpacity).toBeLessThan(1);
      });

      test("each column is one tab stop and the options are not", async ({ page }) => {
        const counts = await page.locator("#time-24h").evaluate((root) => {
          const focusable = [...root.querySelectorAll("[tabindex]")];
          return { columns: root.querySelectorAll('[role="listbox"]').length, tabStops: focusable.filter((el) => el.getAttribute("tabindex") === "0").length, optionsFocusable: root.querySelectorAll('[role="option"][tabindex]').length };
        });
        expect(counts.tabStops).toBe(counts.columns);
        expect(counts.optionsFocusable).toBe(0);
      });

      test("the playground centres each spinner on its selected row", async ({ page }) => {
        const offset = await page.locator("#time-24h .ui-time-picker-column").first().evaluate((col) => {
          const sel = col.querySelector('[aria-selected="true"]')!.getBoundingClientRect();
          const box = col.getBoundingClientRect();
          return Math.abs(sel.top + sel.height / 2 - (box.top + box.height / 2));
        });
        expect(offset).toBeLessThan(4);
      });

      test("the row transition is removed under reduced motion", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        const duration = await page.locator("#time-24h .ui-time-picker-option").first().evaluate((el) => getComputedStyle(el).transitionDuration);
        expect(duration).toBe("0s");
      });
    });
  }
}

test.describe("composition and direction", () => {
  test.beforeEach(async ({ page }) => {
    await openPlayground(page, "default", "light");
  });

  test("inside a popover the popover draws the only frame", async ({ page }) => {
    await page.locator('[popovertarget="time-pop"]').click();
    const frame = await page.locator("#time-popover").evaluate((el) => {
      const cs = getComputedStyle(el);
      return { border: parseFloat(cs.borderTopWidth), padding: parseFloat(cs.paddingTop), open: (el.closest("[popover]") as HTMLElement).matches(":popover-open") };
    });
    expect(frame.open).toBe(true);
    expect(frame.border).toBe(0);
    expect(frame.padding).toBe(0);
  });

  test("RTL lays the columns out from the right, in reading order", async ({ page }) => {
    const xs = await page.locator("#time-rtl .ui-time-picker-column").evaluateAll((cols) => cols.map((c) => c.getBoundingClientRect().left));
    expect(await page.locator("#time-rtl").evaluate((el) => getComputedStyle(el).direction)).toBe("rtl");
    expect(xs[0]!).toBeGreaterThan(xs[1]!);
    expect(xs[1]!).toBeGreaterThan(xs[2]!);
  });
});
