import { expect, test } from "@playwright/test";
import { CORE_ADAPTERS, MODES, inspectElement, openPlayground } from "./helpers.js";

/**
 * ui-combobox (vocabulary v1.34): a searchable select. The playground script
 * supplies the filtering, the highlight and the selection; these tests pin
 * the ARIA wiring, the keyboard model, the popup visibility, the multi-select
 * tags, the loading and invalid looks, RTL and reduced motion, and that the
 * option text and the focus ring reach their contrast targets.
 */

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
      });

      test("the input is a combobox that controls a listbox of options", async ({ page }) => {
        const input = page.locator("#cb-single-input");
        await expect(input).toHaveAttribute("role", "combobox");
        await expect(input).toHaveAttribute("aria-autocomplete", "list");
        await expect(input).toHaveAttribute("aria-controls", "cb-single-list");
        await expect(page.locator("#cb-single-list")).toHaveAttribute("role", "listbox");
        await expect(page.locator("#cb-single-list .ui-combobox-option").first()).toHaveAttribute("role", "option");
      });

      test("ArrowDown opens the popup and moves the highlight, Enter selects and closes", async ({ page }) => {
        const input = page.locator("#cb-single-input");
        const list = page.locator("#cb-single-list");
        await expect(list).toBeHidden();
        await input.focus();
        await page.keyboard.press("ArrowDown");
        await expect(list).toBeVisible();
        const first = page.locator("#cb-single-list .ui-combobox-option").first();
        await expect(first).toHaveAttribute("data-highlighted", "");
        await expect(input).toHaveAttribute("aria-activedescendant", (await first.getAttribute("id")) ?? "");
        await page.keyboard.press("Enter");
        await expect(input).toHaveValue("Amsterdam");
        await expect(input).toHaveAttribute("aria-expanded", "false");
        await expect(list).toBeHidden();
      });

      test("typing filters the options and Escape closes the popup", async ({ page }) => {
        const input = page.locator("#cb-single-input");
        await input.focus();
        await input.fill("ber");
        const visible = page.locator("#cb-single-list .ui-combobox-option:visible");
        await expect(visible).toHaveCount(1);
        await expect(visible).toHaveText("Berlin");
        await page.keyboard.press("Escape");
        await expect(page.locator("#cb-single-list")).toBeHidden();
      });

      test("a highlighted option keeps text contrast of at least 4.5:1", async ({ page }) => {
        await page.locator("#cb-single-input").focus();
        await page.keyboard.press("ArrowDown");
        const info = await page.locator("#cb-single-list [data-highlighted]").evaluate(inspectElement);
        expect(info.textRatio ?? 0).toBeGreaterThanOrEqual(4.5);
      });

      test("the focus ring on the input reaches 3:1 against the page", async ({ page }) => {
        await page.locator("#cb-single-input").focus();
        const info = await page.locator("#cb-single-input").evaluate(inspectElement);
        expect(info.ring.kind).not.toBe("none");
        expect(info.ringRatio ?? 0).toBeGreaterThanOrEqual(3);
      });

      test("multi-select adds a tag per chosen option, and a tag's remove button takes its option back", async ({ page }) => {
        const tags = page.locator("#cb-multi .ui-tag");
        await expect(tags).toHaveCount(2);
        await page.locator("#cb-multi .ui-combobox-trigger").click();
        await page.locator("#cb-multi-o2").click();
        await expect(tags).toHaveCount(3);
        await expect(page.locator("#cb-multi-o2")).toHaveAttribute("aria-selected", "true");
        await page.locator('#cb-multi .ui-tag[data-option="cb-multi-o2"] .ui-tag-remove').click();
        await expect(tags).toHaveCount(2);
        await expect(page.locator("#cb-multi-o2")).toHaveAttribute("aria-selected", "false");
      });

      test("the remove buttons on tags are named buttons", async ({ page }) => {
        const removers = page.locator("#cb-multi .ui-tag-remove");
        await expect(removers).toHaveCount(2);
        for (const label of await removers.evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")))) {
          expect(label).toMatch(/^Remove /);
        }
      });

      test("selected options carry a check mark, not only a heavier label", async ({ page }) => {
        const selected = page.locator('#cb-group .ui-combobox-option[aria-selected="true"]');
        await expect(selected).toHaveCount(1);
        const check = await selected.locator("svg").evaluate((el) => getComputedStyle(el).visibility);
        expect(check).toBe("visible");
        const unselected = page.locator('#cb-group .ui-combobox-option[aria-selected="false"]').first();
        expect(await unselected.locator("svg").evaluate((el) => getComputedStyle(el).visibility)).toBe("hidden");
      });

      test("a pinned empty popup shows its message and no option", async ({ page }) => {
        await expect(page.locator("#cb-empty-popup .ui-combobox-empty")).toBeVisible();
        await expect(page.locator("#cb-empty-list")).toBeHidden();
      });

      test("loading hides the chevron and shows a spinner on the field", async ({ page }) => {
        await expect(page.locator("#cb-loading")).toHaveAttribute("aria-busy", "true");
        await expect(page.locator("#cb-loading .ui-combobox-trigger")).toBeHidden();
        const spinner = await page.locator("#cb-loading").evaluate((el) => getComputedStyle(el, "::after").content);
        expect(spinner).not.toBe("none");
      });

      test("the spinner stops animating under reduced motion", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.reload();
        await page.waitForLoadState("networkidle");
        const animation = await page.locator("#cb-loading").evaluate((el) => getComputedStyle(el, "::after").animationName);
        expect(animation).toBe("none");
      });

      test("the invalid input is named and described, and the disabled field refuses input", async ({ page }) => {
        await expect(page.locator("#cb-invalid-input")).toHaveAttribute("aria-invalid", "true");
        await expect(page.locator("#cb-invalid-input")).toHaveAttribute("aria-describedby", "cb-invalid-error");
        await expect(page.locator("#cb-disabled-input")).toBeDisabled();
      });

      test("RTL puts the chevron at the inline start", async ({ page }) => {
        const trigger = await page.locator("#cb-rtl .ui-combobox-trigger").boundingBox();
        const input = await page.locator("#cb-rtl-input").boundingBox();
        expect(trigger && input && trigger.x < input.x).toBe(true);
      });
    });
  }
}
