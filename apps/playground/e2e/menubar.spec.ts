import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, inspectElement, openPlayground } from "./helpers.js";

/**
 * WCAG contrast of the trigger text against its background composited over
 * the bar. inspectElement ignores alpha, so a translucent open fill needs this.
 * Runs in the browser, so it must stay self-contained.
 */
function openContrast(el: Element): number {
  const cnv = el.ownerDocument.createElement("canvas");
  cnv.width = cnv.height = 1;
  const ctx = cnv.getContext("2d", { willReadFrequently: true });
  if (!ctx) return 0;
  const transparent = (c: string) => c === "rgba(0, 0, 0, 0)" || c === "transparent";
  let backdrop = "rgb(255, 255, 255)";
  for (let n: Element | null = el.parentElement; n; n = n.parentElement) {
    const c = getComputedStyle(n).backgroundColor;
    if (!transparent(c)) {
      backdrop = c;
      break;
    }
  }
  const px = (paint: string[]) => {
    ctx.clearRect(0, 0, 1, 1);
    for (const css of paint) {
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
    }
    return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v / 255);
  };
  const cs = getComputedStyle(el);
  const bg = px([backdrop, cs.backgroundColor]);
  const text = px([cs.color]);
  const lum = (rgb: number[]) => {
    const [r, g, b] = rgb.map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [lum(bg), lum(text)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
      });

      test("axe: the section has no violations", async ({ page }) => {
        const results = await new AxeBuilder({ page }).include("#menubar-demo").analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });

      test("is a menubar of triggers whose panels stay hidden until opened", async ({ page }) => {
        const bar = page.locator("#menubar-basic");
        await expect(bar).toHaveAttribute("role", "menubar");
        const display = await bar.evaluate((el) => getComputedStyle(el).display);
        expect(display).toBe("flex");
        await expect(page.locator("#mb-file")).toHaveAttribute("aria-expanded", "false");
        await expect(page.locator("#mb-file-menu")).toBeHidden();
      });

      test("a click opens one panel at a time, and the caret turns over", async ({ page }) => {
        const file = page.locator("#mb-file");
        await file.click();
        await expect(file).toHaveAttribute("aria-expanded", "true");
        await expect(page.locator("#mb-file-menu")).toBeVisible();
        const turned = await file.evaluate((el) => getComputedStyle(el, "::after").transform);
        expect(turned).not.toBe("none");

        await page.locator("#mb-edit").click();
        await expect(page.locator("#mb-edit")).toHaveAttribute("aria-expanded", "true");
        await expect(file).toHaveAttribute("aria-expanded", "false");
        await expect(page.locator("#mb-file-menu")).toBeHidden();
      });

      test("keyboard: Enter opens and focuses the first item, Escape closes and returns focus", async ({ page }) => {
        const file = page.locator("#mb-file");
        await file.focus();
        await page.keyboard.press("Enter");
        await expect(page.locator("#mb-file-menu [role='menuitem']").nth(0)).toBeFocused();
        await page.keyboard.press("ArrowDown");
        await expect(page.locator("#mb-file-menu [role='menuitem']").nth(1)).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(file).toBeFocused();
        await expect(file).toHaveAttribute("aria-expanded", "false");
      });

      test("keyboard: ArrowRight on a closed trigger only moves focus to the next one", async ({ page }) => {
        await page.locator("#mb-file").focus();
        await page.keyboard.press("ArrowRight");
        await expect(page.locator("#mb-edit")).toBeFocused();
        await expect(page.locator("#mb-edit")).toHaveAttribute("aria-expanded", "false");
        await expect(page.locator("#mb-edit-menu")).toBeHidden();
      });

      test("keyboard: with a panel open, ArrowRight opens the next panel", async ({ page }) => {
        await page.locator("#mb-file").focus();
        await page.keyboard.press("Enter");
        await page.keyboard.press("Escape");
        await page.locator("#mb-file").focus();
        await page.keyboard.press("Enter");
        await page.keyboard.press("ArrowRight");
        await expect(page.locator("#mb-edit")).toHaveAttribute("aria-expanded", "true");
        await expect(page.locator("#mb-edit-menu [role='menuitem']").nth(0)).toBeFocused();
        await expect(page.locator("#mb-file")).toHaveAttribute("aria-expanded", "false");
      });

      test("the trigger's focus ring is at least 3:1 and the open text meets 4.5:1", async ({ page }) => {
        // settle the background fade, so the open colour is measured, not mid-transition
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important}" });
        const file = page.locator("#mb-file");
        await file.focus();
        await page.keyboard.press("Enter");
        await page.keyboard.press("Escape");
        const info = await file.evaluate(inspectElement);
        expect(info.ring.kind).not.toBe("none");
        expect(info.ringRatio ?? 0).toBeGreaterThanOrEqual(3);

        await page.locator("#mb-file").click();
        expect(await page.locator("#mb-file").evaluate(openContrast)).toBeGreaterThanOrEqual(4.5);
      });

      test("the separator is a vertical rule between triggers", async ({ page }) => {
        const sep = page.locator('#menubar-basic > .ui-menu-separator[aria-orientation="vertical"]');
        await expect(sep).toHaveAttribute("role", "separator");
        const box = await sep.boundingBox();
        expect(box?.width).toBe(1);
        expect(box?.height ?? 0).toBeGreaterThan(10);
      });

      test("disabled triggers are announced and dimmed", async ({ page }) => {
        const off = page.locator("#mb-off");
        await expect(off).toBeDisabled();
        const opacity = await off.evaluate((el) => parseFloat(getComputedStyle(el).opacity));
        expect(opacity).toBeLessThan(1);
      });

      test("ghost bars drop their border and fill", async ({ page }) => {
        const ghost = await page.locator("#menubar-ghost").evaluate((el) => {
          const cs = getComputedStyle(el);
          return { border: parseFloat(cs.borderTopWidth) > 0 && cs.borderTopColor !== "rgba(0, 0, 0, 0)", bg: cs.backgroundColor };
        });
        expect(ghost.bg === "rgba(0, 0, 0, 0)" || ghost.bg === "transparent").toBe(true);
        expect(ghost.border).toBe(false);
      });
    });
  }
}

test.describe("navigation flyout (navbar + dropdown + menu)", () => {
  test("axe: the flyout navigation has no violations", async ({ page }) => {
    await openPlayground(page, "default", "light");
    const results = await new AxeBuilder({ page }).include("#navbar-flyout").analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test("the trigger toggles its panel, Escape closes it and returns focus", async ({ page }) => {
    await openPlayground(page, "default", "light");
    const btn = page.locator("#flyout-products-btn");
    const panel = page.locator("#flyout-products-panel");
    await expect(panel).toBeHidden();
    await btn.click();
    await expect(btn).toHaveAttribute("aria-expanded", "true");
    await expect(panel).toBeVisible();
    await expect(panel.locator("a").first()).toBeVisible();
    await expect(page.locator("#flyout-products-panel [role='menuitem']")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(btn).toHaveAttribute("aria-expanded", "false");
    await expect(btn).toBeFocused();
    await expect(panel).toBeHidden();
  });
});
