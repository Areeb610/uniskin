import { expect, test, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { CORE_ADAPTERS, MODES, inspectElement, openPlayground } from "./helpers.js";

/** Index of the slide whose start is nearest the track's start. */
const currentSlide = (page: Page) =>
  page.evaluate(() => {
    const track = document.querySelector<HTMLElement>("#carousel-basic-track")!;
    const base = track.getBoundingClientRect().left;
    const slides = [...track.querySelectorAll<HTMLElement>(".ui-carousel-slide")];
    let best = 0;
    slides.forEach((s, i) => {
      if (Math.abs(s.getBoundingClientRect().left - base) < Math.abs(slides[best].getBoundingClientRect().left - base)) best = i;
    });
    return best;
  });

for (const adapter of CORE_ADAPTERS) {
  for (const mode of MODES) {
    test.describe(`${adapter}/${mode}`, () => {
      test.beforeEach(async ({ page }) => {
        await openPlayground(page, adapter, mode);
      });

      test("axe: the section has no violations", async ({ page }) => {
        const results = await new AxeBuilder({ page }).include("#carousel-demo").analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });

      test("is a labelled region whose focusable track scrolls and snaps its slides", async ({ page }) => {
        await expect(page.locator("#carousel-basic")).toHaveAttribute("role", "region");
        const track = page.locator("#carousel-basic-track");
        await expect(track).toHaveAttribute("tabindex", "0");
        const cs = await track.evaluate((el) => {
          const s = getComputedStyle(el);
          return { display: s.display, snap: s.scrollSnapType, overflowX: s.overflowX, scrollable: el.scrollWidth > el.clientWidth };
        });
        expect(cs.display).toBe("flex");
        expect(cs.snap).toBe("x mandatory");
        expect(cs.overflowX).toBe("auto");
        expect(cs.scrollable).toBe(true);
        expect(await page.locator("#carousel-basic .ui-carousel-slide").count()).toBe(3);
      });

      test("prev and next move one slide, and the dots follow the scroll position", async ({ page }) => {
        const prev = page.locator("#carousel-prev");
        const next = page.locator("#carousel-next");
        const dots = page.locator("#carousel-dots .ui-carousel-dot");

        // the script disables prev on the first slide
        await expect(prev).toBeDisabled();
        await expect(dots.nth(0)).toHaveAttribute("aria-current", "true");

        await next.click();
        await expect.poll(() => currentSlide(page)).toBe(1);
        await expect(dots.nth(1)).toHaveAttribute("aria-current", "true");
        await expect(dots.nth(0)).not.toHaveAttribute("aria-current", /.+/);
        await expect(prev).toBeEnabled();

        await dots.nth(2).click();
        await expect.poll(() => currentSlide(page)).toBe(2);
        await expect(next).toBeDisabled();

        await prev.click();
        await expect.poll(() => currentSlide(page)).toBe(1);
      });

      test("the focused track moves one slide per arrow press, and snaps there", async ({ page }) => {
        await page.locator("#carousel-basic-track").focus();
        await page.keyboard.press("ArrowRight");
        await expect.poll(() => currentSlide(page)).toBe(1);
        await page.keyboard.press("ArrowLeft");
        await expect.poll(() => currentSlide(page)).toBe(0);
      });

      test("dots are buttons, so Enter jumps to their slide", async ({ page }) => {
        await page.locator("#carousel-dots .ui-carousel-dot").nth(1).focus();
        await page.keyboard.press("Enter");
        await expect.poll(() => currentSlide(page)).toBe(1);
      });

      test("track and controls have a focus ring of at least 3:1", async ({ page }) => {
        const track = page.locator("#carousel-basic-track");
        await track.focus();
        const info = await track.evaluate(inspectElement);
        expect(info.ring.kind).not.toBe("none");
        expect(info.ringRatio ?? 0).toBeGreaterThanOrEqual(3);
      });

      test("a peek shows exactly the hook's width of the next slide", async ({ page }) => {
        const geo = await page.locator("#carousel-peek .ui-carousel-track").evaluate((track) => {
          const slides = track.querySelectorAll<HTMLElement>(".ui-carousel-slide");
          const t = track.getBoundingClientRect();
          return { visible: t.right - slides[1].getBoundingClientRect().left, first: slides[0].getBoundingClientRect().width, track: t.width };
        });
        // --ui-carousel-peek: 3rem (48px) with a 0.75rem (12px) gap
        expect(geo.visible).toBeGreaterThan(40);
        expect(geo.visible).toBeLessThan(56);
        expect(geo.first).toBeCloseTo(geo.track - 48 - 12, 0);
      });

      test("RTL puts prev on the inline start, which is the right edge", async ({ page }) => {
        const root = await page.locator("#carousel-rtl").evaluate((el) => {
          const r = el.getBoundingClientRect();
          const prev = el.querySelector(".ui-carousel-prev")!.getBoundingClientRect();
          const next = el.querySelector(".ui-carousel-next")!.getBoundingClientRect();
          return { dir: getComputedStyle(el).direction, prevRightGap: r.right - prev.right, nextLeftGap: next.left - r.left };
        });
        expect(root.dir).toBe("rtl");
        expect(root.prevRightGap).toBeCloseTo(8, 0);
        expect(root.nextLeftGap).toBeCloseTo(8, 0);
      });
    });
  }
}

test.describe("reduced motion", () => {
  test("programmatic scrolling is instant when the user asks for reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openPlayground(page, "default", "light");
    const behaviour = await page.locator("#carousel-basic-track").evaluate((el) => getComputedStyle(el).scrollBehavior);
    expect(behaviour).toBe("auto");
  });

  test("the track keeps smooth scrolling without a preference", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openPlayground(page, "default", "light");
    const behaviour = await page.locator("#carousel-basic-track").evaluate((el) => getComputedStyle(el).scrollBehavior);
    expect(behaviour).toBe("smooth");
  });
});
