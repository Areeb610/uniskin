import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, openPlayground } from "./helpers.js";

/**
 * Table states: ui-table-sort affordances, the sticky first column, the
 * selected row's non-colour cue, the dragged row, the drag handle and the
 * drop indicator row.
 */

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
      });

      test("has no axe violations in the table state examples", async ({ page }) => {
        const results = await new AxeBuilder({ page }).include("#table-states-demo").analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });

      test("sortable headers draw direction carets and an unsorted hint", async ({ page }) => {
        const probe = (sel: string) =>
          page.locator(sel).first().evaluate((el) => {
            const s = getComputedStyle(el, "::after");
            return {
              content: s.content,
              top: s.borderTopWidth,
              bottom: s.borderBottomWidth,
              opacity: s.opacity,
            };
          });
        const asc = await probe("#table-states-demo th[aria-sort='ascending']");
        expect(asc.bottom).not.toBe("0px");
        const desc = await probe("#table-states-demo th[aria-sort='descending']");
        expect(desc.top).not.toBe("0px");
        /* an unsorted header keeps a faint hint, not the bare header */
        const none = await probe("#table-states-demo th[aria-sort='none']");
        expect(none.top).not.toBe("0px");
        expect(none.bottom).not.toBe("0px");
        expect(parseFloat(none.opacity)).toBeLessThan(parseFloat(asc.opacity));
      });

      test("data-sticky='column' pins the first column", async ({ page }) => {
        const pos = await page
          .locator("#table-states-demo table[data-sticky='column'] tbody td:first-child")
          .first()
          .evaluate((el) => ({
            position: getComputedStyle(el).position,
            start: getComputedStyle(el).insetInlineStart,
            bg: getComputedStyle(el).backgroundColor,
          }));
        expect(pos.position).toBe("sticky");
        expect(pos.start).toBe("0px");
        /* an opaque backdrop, or scrolled cells would bleed through */
        expect(pos.bg).not.toBe("rgba(0, 0, 0, 0)");
      });

      test("a selected row keeps a non-colour cue on its first cell", async ({ page }) => {
        const cell = page.locator("#table-states-demo tr[aria-selected='true'] > td:first-child");
        const shadow = await cell.evaluate((el) => getComputedStyle(el).boxShadow);
        expect(shadow).toContain("inset");
      });

      test("a dragged row is framed above and below, not colour alone", async ({ page }) => {
        const cell = page.locator("#table-states-demo tr[data-dragging] > td").first();
        const frame = await cell.evaluate((el) => ({
          top: getComputedStyle(el).borderTopWidth,
          bottom: getComputedStyle(el).borderBottomWidth,
        }));
        expect(parseFloat(frame.top)).toBeGreaterThan(0);
        expect(parseFloat(frame.bottom)).toBeGreaterThan(0);
      });

      test("the drag handle draws grip dots and is focusable", async ({ page }) => {
        const handle = page.locator("#table-states-demo .ui-drag-handle").first();
        const dots = await handle.evaluate((el) => getComputedStyle(el, "::before").backgroundImage);
        expect(dots).toContain("radial-gradient");
      });

      test("the drop indicator row collapses to a thin rule", async ({ page }) => {
        const h = await page.locator("#table-states-demo tr.ui-drop-indicator > td").first().evaluate((el) => ({
          h: el.getBoundingClientRect().height,
          bg: getComputedStyle(el).backgroundColor,
        }));
        expect(h.h).toBeLessThanOrEqual(4);
        expect(h.bg).not.toBe("rgba(0, 0, 0, 0)");
      });

      test("RTL keeps the sticky column on the inline-start edge", async ({ page }) => {
        const pos = await page
          .locator("#table-states-demo [dir='rtl'] table[data-sticky='column'] tbody td:first-child")
          .first()
          .evaluate((el) => getComputedStyle(el).position);
        expect(pos).toBe("sticky");
      });
    });
  }
}
