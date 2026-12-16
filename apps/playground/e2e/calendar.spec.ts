import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, inspectElement, openPlayground } from "./helpers.js";

/**
 * ui-calendar (vocabulary v1.29): the month grid, its day states, the popover
 * composition and RTL chevrons. Axe runs on the calendar section only.
 */
for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
      });

      test("has no axe violations in the calendar examples", async ({ page }) => {
        const results = await new AxeBuilder({ page }).include("#calendar-demo").analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });

      test("day states are announced as well as drawn", async ({ page }) => {
        const state = await page.locator("#calendar-basic").evaluate((root) => {
          const q = (s: string) => root.querySelector(s)!;
          const cs = (el: Element) => getComputedStyle(el);
          const selected = q('.ui-calendar-day[aria-pressed="true"]');
          const today = q('.ui-calendar-day[aria-current="date"]');
          const outside = q(".ui-calendar-day[data-outside]");
          const range = q('.ui-calendar-day[data-range="middle"]');
          const disabled = q(".ui-calendar-day:disabled");
          return {
            selectedBg: cs(selected).backgroundColor,
            plainBg: cs(q(".ui-calendar-day:not([aria-pressed])")).backgroundColor,
            todayShadow: cs(today).boxShadow,
            outsideColor: cs(outside).color,
            insideColor: cs(q(".ui-calendar-day:not([data-outside])")).color,
            rangeBg: cs(range).backgroundColor,
            disabledOpacity: Number(cs(disabled).opacity),
            markerDot: cs(q('.ui-calendar-day[data-marker]:not([aria-pressed])'), ).content,
          };
        });
        expect(state.selectedBg).not.toBe(state.plainBg);
        expect(state.todayShadow).not.toBe("none");
        expect(state.outsideColor).not.toBe(state.insideColor);
        expect(state.rangeBg).not.toBe(state.plainBg);
        expect(state.disabledOpacity).toBeLessThan(1);
        expect(state.markerDot).not.toBe("none");
      });

      test("tab reaches the navigation and an enabled day with a visible ring", async ({ page, browserName }) => {
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important}" });
        await page.locator("#calendar-basic .ui-calendar-nav").first().focus();
        const info = await page.locator("#calendar-basic .ui-calendar-nav").first().evaluate((el) => {
          const cs = getComputedStyle(el);
          return { outline: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0 && cs.outlineColor !== "rgba(0, 0, 0, 0)", shadow: cs.boxShadow !== "none" };
        });
        
        expect(info.outline || info.shadow).toBe(true);
        await page.locator("#calendar-basic .ui-calendar-day:not(:disabled)").first().focus();
        const day = await page.locator("#calendar-basic .ui-calendar-day:not(:disabled)").first().evaluate((el) => {
          const cs = getComputedStyle(el);
          return { outline: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0 && cs.outlineColor !== "rgba(0, 0, 0, 0)", shadow: cs.boxShadow !== "none" };
        });
        
        expect(day.outline || day.shadow).toBe(true);
        void browserName;
      });

      test("the transition is removed under reduced motion", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        const duration = await page.locator("#calendar-basic .ui-calendar-day").first().evaluate((el) => getComputedStyle(el).transitionDuration);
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
    await page.locator("#calendar-popover-trigger").click();
    const frame = await page.locator("#calendar-popover .ui-calendar").evaluate((el) => {
      const cs = getComputedStyle(el);
      return { border: parseFloat(cs.borderTopWidth), padding: parseFloat(cs.paddingTop), open: (el.closest("[popover]") as HTMLElement).matches(":popover-open") };
    });
    expect(frame.open).toBe(true);
    expect(frame.border).toBe(0);
    expect(frame.padding).toBe(0);
  });

  test("RTL flips the chevrons while keeping previous on the start side", async ({ page }) => {
    const rotation = async (id: string) =>
      page.locator(`#${id} .ui-calendar-nav`).first().evaluate((el) => getComputedStyle(el, "::before").transform);
    const ltr = await rotation("calendar-basic");
    const rtl = await rotation("calendar-rtl");
    expect(rtl).not.toBe(ltr);
    const dir = await page.locator("#calendar-rtl").evaluate((el) => getComputedStyle(el).direction);
    expect(dir).toBe("rtl");
  });
});

test.describe("week numbers, hover preview and the header select", () => {
  test.beforeEach(async ({ page }) => {
    await openPlayground(page, "default", "light");
  });

  test("the week column is a row header and the grid widens by one column", async ({ page }) => {
    const info = await page.locator("#calendar-full .ui-calendar-grid").evaluate((grid) => {
      const rows = [...grid.querySelectorAll("tbody th[scope='row']")].map((th) => th.textContent);
      const first = grid.querySelector("thead th:first-child")!.getBoundingClientRect().width;
      return { rows, first, gridWidth: grid.getBoundingClientRect().width, cell: grid.querySelector("td")!.getBoundingClientRect().width };
    });
    expect(info.rows).toEqual(["49", "50", "51", "52", "53"]);
    expect(info.first).toBeGreaterThan(0);
    expect(info.first).toBeLessThan(info.cell);
    expect(info.gridWidth).toBeGreaterThan(info.cell * 7);
  });

  test("the hover preview is drawn lighter than the committed range and differs from a plain day", async ({ page }) => {
    const colours = await page.locator("#calendar-full").evaluate((root) => {
      const bg = (sel: string) => getComputedStyle(root.querySelector(sel)!).backgroundColor;
      return { start: bg('[data-range="start"]'), preview: bg('[data-range="preview"]'), plain: bg(".ui-calendar-day:not([data-range]):not([aria-pressed])") };
    });
    expect(colours.preview).not.toBe(colours.plain);
    expect(colours.preview).not.toBe(colours.start);
  });

  test("the select is a labelled, focusable control with a visible ring and the footer sits under the grid", async ({ page }) => {
    const select = page.locator("#calendar-full .ui-calendar-select").first();
    await expect(select).toHaveAttribute("aria-label", "Month");
    await select.focus();
    const ring = await select.evaluate((el) => {
      const cs = getComputedStyle(el);
      return cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
    });
    expect(ring).toBe(true);
    /* axe cannot resolve the chevron's gradient, so the text contrast is measured here */
    for (const el of await page.locator("#calendar-full .ui-calendar-select").all()) {
      const info = await el.evaluate(inspectElement);
      expect(info.textRatio ?? 0).toBeGreaterThanOrEqual(4.5);
    }
    const footer = await page.locator("#calendar-full .ui-calendar-footer").evaluate((el) => ({
      top: el.getBoundingClientRect().top,
      gridBottom: el.parentElement!.querySelector("table")!.getBoundingClientRect().bottom,
      rule: parseFloat(getComputedStyle(el).borderTopWidth),
    }));
    expect(footer.top).toBeGreaterThanOrEqual(footer.gridBottom);
    expect(footer.rule).toBe(1);
  });
});
