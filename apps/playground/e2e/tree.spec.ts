import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, openPlayground } from "./helpers.js";

/**
 * ui-tree (vocabulary v1.31): nested ARIA tree markup, the native <details>
 * and aria-expanded expand affordances, connectors and selected rows.
 */
for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
      });

      test("has no axe violations in the tree examples", async ({ page }) => {
        const results = await new AxeBuilder({ page }).include("#tree-demo").analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });

      test("a native details branch toggles with its summary", async ({ page }) => {
        const summary = page.locator("#tree-src");
        expect(await page.locator("#tree-basic details").first().evaluate((el) => (el as HTMLDetailsElement).open)).toBe(true);
        await summary.focus();
        await page.keyboard.press("Enter");
        expect(await page.locator("#tree-basic details").first().evaluate((el) => (el as HTMLDetailsElement).open)).toBe(false);
      });

      test("an aria-expanded branch hides its group while collapsed", async ({ page }) => {
        const shown = await page.locator("#tree-button-closed + .ui-tree-group").evaluate((el) => getComputedStyle(el).display);
        expect(shown).toBe("none");
        const open = await page.locator("#tree-button-open + .ui-tree-group").evaluate((el) => getComputedStyle(el).display);
        expect(open).toBe("block");
      });

      test("the selected row is marked by state and by a bar, not colour alone", async ({ page }) => {
        const row = await page.locator("#tree-selected").evaluate((el) => {
          const cs = getComputedStyle(el);
          return { weight: Number(cs.fontWeight), bar: parseFloat(cs.borderInlineStartWidth), selected: el.getAttribute("aria-selected") };
        });
        expect(row.selected).toBe("true");
        expect(row.weight).toBeGreaterThanOrEqual(600);
        expect(row.bar).toBeGreaterThan(0);
      });

      test("connectors draw a line down each nested group", async ({ page }) => {
        const line = await page.locator("#tree-basic .ui-tree-group").first().evaluate((el) => parseFloat(getComputedStyle(el).borderInlineStartWidth));
        expect(line).toBe(1);
      });

      test("keyboard focus shows a visible ring on a row", async ({ page }) => {
        await page.locator("#tree-selected").focus();
        const info = await page.locator("#tree-selected").evaluate((el) => {
          const cs = getComputedStyle(el);
          return { outline: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0 && cs.outlineColor !== "rgba(0, 0, 0, 0)", shadow: cs.boxShadow !== "none" };
        });
        
        expect(info.outline || info.shadow).toBe(true);
      });

      test("disabled rows are dimmed and announced", async ({ page }) => {
        await expect(page.locator("#tree-disabled")).toHaveAttribute("aria-disabled", "true");
        expect(await page.locator("#tree-disabled").evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
      });
    });
  }
}

test.describe("tree motion and direction", () => {
  test("the row hover fade is removed under reduced motion", async ({ page }) => {
    await openPlayground(page, "default", "light");
    await page.emulateMedia({ reducedMotion: "reduce" });
    const duration = await page.locator("#tree-selected").evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(duration).toBe("0s");
  });

  test("RTL rotates the closed chevron to face the start side", async ({ page }) => {
    await openPlayground(page, "default", "light");
    const dir = await page.locator("#tree-rtl").evaluate((el) => getComputedStyle(el).direction);
    expect(dir).toBe("rtl");
    const transform = await page.locator("#tree-rtl .ui-tree-item").first().evaluate((el) => getComputedStyle(el, "::before").transform);
    expect(transform).not.toBe("none");
  });
});
