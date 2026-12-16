import { expect, test } from "@playwright/test";
import { ADAPTERS, MODES, inspectElement, openPlayground, tabKeys } from "./helpers.js";

const FOCUSABLE = [
  // roving tabindex (ui-menubar): only one trigger is a tab stop; the others
  // are reached with arrow keys, asserted in e2e/menubar.spec.ts
  "button:not([disabled]):not([tabindex='-1'])",
  "a[href]",
  // native radios: Tab only enters a group once, at the checked radio —
  // the others are reached with arrow keys (asserted separately below)
  "input:not(:disabled):not([type='radio'])",
  "input[type='radio']:checked:not(:disabled)",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[role='tab']:not([disabled])",
  "[role='switch']:not([disabled]):not([aria-disabled='true'])",
  // ui-accordion-trigger: the native <summary> is the keyboard-focusable control
  "summary",
  // scrollable ui-table-wrap (decision 003 §4): consumers add tabindex=0
  "[tabindex='0']:not([disabled]):not([aria-disabled='true'])",
  // ui-editor-content: an editable region takes focus like a text field
  "[contenteditable]:not([contenteditable='false'])",
].join(",");

const DISABLED_LOOKING = '.ui-disabled, :disabled, [aria-disabled="true"]';

/**
 * Known focus-ring defects (ring < 3:1 or invisible) — each maps to an entry
 * in docs/qa/a11y-2026-11.md. When a skin is fixed the list shrinks, this
 * test fails, and both must be updated. Keys: adapter/mode.
 */
const KNOWN_RING_DEFECTS: Record<string, string[]> = {
  "default/light": [],
  "shadcn/light": [],
  "daisyui/light": [],
  "daisyui/dark": [],
};
KNOWN_RING_DEFECTS["default/dark"] = KNOWN_RING_DEFECTS["default/light"];
KNOWN_RING_DEFECTS["shadcn/dark"] = KNOWN_RING_DEFECTS["shadcn/light"];

for (const adapter of ADAPTERS) {
  for (const mode of MODES) {
    test(`${adapter}/${mode}: Tab reaches every interactive element with a visible focus ring`, async ({
      page,
      browserName,
    }) => {
      /* the traversal visits every stop in the page, including the editor regions */
      test.setTimeout(120_000);
      const { next: tabNext } = tabKeys(browserName);
      await openPlayground(page, adapter, mode);
      // settle focus-ring transitions so computed styles are the final state
      await page.addStyleTag({
        content: "*,*::before,*::after{transition:none!important}",
      });

      const count = await page.evaluate((sel) => {
        const els = [...document.querySelectorAll(sel)].filter(
          (el) => (el as HTMLElement).checkVisibility({ checkVisibilityCSS: true }),
        );
        els.forEach((el, i) => el.setAttribute("data-kbd-i", String(i)));
        return els.length;
      }, FOCUSABLE);

      const seen = new Set<number>();
      const failures: string[] = [];
      const badRings: string[] = [];

      // Keep tabbing until every counted element has been offered focus.
      // count + 2 is not enough: browsers may add implicit tab stops that the
      // selector doesn't count — e.g. Firefox gives scrollable regions a tab
      // stop — which pushes elements past the end of a fixed press budget.
      const maxPresses = count * 3 + 10;
      for (let i = 0; i < maxPresses && seen.size < count; i++) {
        await page.keyboard.press(tabNext);
        const handle = await page.evaluateHandle(() => document.activeElement);
        const idx = await handle.evaluate((el) =>
          el instanceof Element ? el.getAttribute("data-kbd-i") : null,
        );
        if (idx === null) {
          await handle.dispose();
          continue;
        }
        if (!seen.has(Number(idx))) {
          seen.add(Number(idx));
          const info = await handle.evaluate(inspectElement);
          if (info.ring.kind === "none" || (info.ringRatio ?? 0) < 3)
            badRings.push(
              `${info.descriptor}  [${info.ring.kind} ${info.ring.color} ` +
                `on ${info.background} = ${info.ringRatio?.toFixed(2) ?? "?"}:1]`,
            );
          const disabled = await handle.evaluate(
            (el, sel) => ({
              looks: !!el && el.matches(sel),
              announced:
                !!el &&
                (el.matches(":disabled") ||
                  el.getAttribute("aria-disabled") === "true"),
            }),
            DISABLED_LOOKING,
          );
          if (disabled.looks && !disabled.announced)
            failures.push(
              `disabled-looking but not announced: ${info.descriptor}`,
            );
        }
        await handle.dispose();
      }

      if (count - seen.size > 0) {
        const missed = await page.evaluate(
          (want) =>
            [...document.querySelectorAll("[data-kbd-i]")]
              .filter((el) => want.includes(Number(el.getAttribute("data-kbd-i"))))
              .map(
                (el) =>
                  `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}` +
                  `${el.getAttribute("class") ? "." + String(el.getAttribute("class")).trim().split(/\s+/).join(".") : ""}` +
                  ` ${el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 40) ?? ""}`.trimEnd(),
              ),
          [...Array(count).keys()].filter((i) => !seen.has(i)),
        );
        failures.push(
          `${missed.length} interactive element(s) never received focus: ${missed.join(" | ")}`,
        );
      }
      expect(failures).toEqual([]);
      expect(
        badRings.map((b) => b.split("  [")[0]),
        `focus rings < 3:1 (docs/qa/a11y-2026-11.md):\n${badRings.join("\n")}`,
      ).toEqual(KNOWN_RING_DEFECTS[`${adapter}/${mode}`] ?? []);
    });
  }

  test(`${adapter}: radio group follows native keyboard behaviour`, async ({ page, browserName }) => {
    const { next: tabNext, prev: tabPrev } = tabKeys(browserName);
    await openPlayground(page, adapter, "light");
    await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important}" });
    const radios = page.locator("#radio-plan input[type='radio']");
    await radios.nth(0).focus();
    await expect(radios.nth(0)).toBeChecked();
    await page.keyboard.press("ArrowDown");
    await expect(radios.nth(1)).toBeFocused();
    await expect(radios.nth(1)).toBeChecked();
    await expect(radios.nth(0)).not.toBeChecked();
    await page.keyboard.press("ArrowRight");
    await expect(radios.nth(2)).toBeChecked();
    if (browserName === "webkit") {
      // WebKit natively clamps arrow keys at the ends of a radio group instead of wrapping.
      await page.keyboard.press("ArrowUp");
      await expect(radios.nth(1)).toBeChecked();
      await page.keyboard.press("ArrowDown");
      await expect(radios.nth(2)).toBeChecked();
    } else {
      // Chromium and Firefox wrap around at the ends of a radio group.
      await page.keyboard.press("ArrowDown");
      await expect(radios.nth(0)).toBeChecked();
      await page.keyboard.press("ArrowUp");
      await expect(radios.nth(2)).toBeChecked();
    }
    // one tab stop in the group: Tab leaves it
    await page.keyboard.press(tabNext);
    const stillInGroup = await page.evaluate(
      () => !!document.activeElement?.closest("#radio-plan"),
    );
    expect(stillInGroup).toBe(false);
    // Shift+Tab returns to the checked radio, not the first
    await page.keyboard.press(tabPrev);
    await expect(radios.nth(2)).toBeFocused();
    // disabled radios are natively unfocusable and announced as disabled
    const disabled = page.locator("input.ui-radio[disabled]");
    expect(await disabled.count()).toBeGreaterThan(0);
    for (const el of await disabled.all()) await expect(el).toBeDisabled();
  });

  test(`${adapter}: busy buttons keep a readable label`, async ({ page }) => {
    await openPlayground(page, adapter, "light");

    const bad: string[] = [];
    const busy = page.locator("button.ui-loading, button[aria-busy='true']");
    for (let i = 0; i < (await busy.count()); i++) {
      const btn = busy.nth(i);
      const info = await btn.evaluate(inspectElement);
      const name = (await btn.evaluate((el) => (el.textContent ?? "").trim()))
        .length;
      if (name === 0) bad.push(`${info.descriptor}: no accessible name`);
      if ((info.textRatio ?? 0) < 4.5)
        bad.push(
          `${info.descriptor}: label ${info.textRatio?.toFixed(2) ?? "?"}:1 ` +
            `on ${info.elementBg}`,
        );
    }
    expect(bad, "docs/qa/a11y-2026-11.md").toEqual([]);
  });

  test(`${adapter}: tabs and modal use the documented ARIA`, async ({ page }) => {
    await openPlayground(page, adapter, "light");

    const tabIssues = await page.evaluate(() => {
      const issues: string[] = [];
      document.querySelectorAll(".ui-tabs").forEach((list, li) => {
        if (list.getAttribute("role") !== "tablist")
          issues.push(`ui-tabs[${li}] missing role=tablist`);
        const tabs = list.querySelectorAll(".ui-tab");
        if (![...tabs].some((t) => t.getAttribute("aria-selected") === "true"))
          issues.push(`ui-tabs[${li}] has no selected tab`);
        tabs.forEach((t, ti) => {
          if (t.getAttribute("role") !== "tab")
            issues.push(`ui-tabs[${li}] .ui-tab[${ti}] missing role=tab`);
          if (!["true", "false"].includes(t.getAttribute("aria-selected") ?? ""))
            issues.push(`ui-tabs[${li}] .ui-tab[${ti}] missing aria-selected`);
        });
      });
      return issues;
    });
    expect(tabIssues).toEqual([]);

    // modal is a real <dialog> opened with showModal(); Esc closes it.
    const modal = page.locator("dialog.ui-modal#demo-modal");
    await expect(modal).toHaveAttribute("aria-label", "Delete project");
    // Open via keyboard so the opener is focused across all engines (macOS WebKit
    // does not focus <button> on mouse click, so focus-return needs a focused opener).
    const opener = page.locator("#open-modal");
    await opener.focus();
    await page.keyboard.press("Enter");
    await expect(modal).toBeVisible();
    const focusInside = await page.evaluate(() => {
      const d = document.querySelector("dialog.ui-modal");
      return (
        document.activeElement === d || !!d?.contains(document.activeElement)
      );
    });
    expect(focusInside, "focus must be inside the open dialog").toBe(true);
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    const restored = await page.evaluate(
      () => document.activeElement?.id === "open-modal",
    );
    expect(restored, "focus returns to the opener on close").toBe(true);
  });
}
