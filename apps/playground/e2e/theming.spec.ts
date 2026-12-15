import { expect, test, type Page } from "@playwright/test";
import { join } from "node:path";
import { compileWithFiles, playgroundRoot } from "../tests/compile.js";

/**
 * The cascade, in a real browser: Tailwind utilities override modifiers, the
 * `primary` option recolours the primary intent, and `data-ui-theme` makes
 * token aliases resolve on a themed wrapper.
 */

const shadcn = join(playgroundRoot, "node_modules", "@uniskin", "shadcn", "dist", "index.js");

const HTML = `
<button id="plainbg" class="ui-button ui-primary bg-blue-600">f</button>
<button id="hoverbg" class="ui-button ui-primary ui-outline bg-blue-600 hover:bg-red-600">g</button>
<button id="custom" class="ui-button intent-info">h</button>
<button id="outline" class="ui-button ui-primary ui-outline bg-blue-600 text-white border-none">a</button>
<button id="plain" class="ui-button ui-primary">b</button>
<button id="ghost" class="ui-button ui-primary ui-ghost">c</button>
<input id="check" type="checkbox" class="ui-checkbox">
<div style="--primary: 120 100% 25%"><button id="unscoped" class="ui-button ui-primary">d</button></div>
<div style="--primary: 120 100% 25%" data-ui-theme><button id="scoped" class="ui-button ui-primary">e</button></div>
`;

async function render(page: Page, options: string, extraCss = "") {
  const css = compileWithFiles({ "index.html": HTML }, options, extraCss);
  await page.setContent(`<!doctype html><style>${css} * { transition: none !important }</style>${HTML}`);
}

const style = (page: Page, id: string, property: string) =>
  page.locator(`#${id}`).evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), property);

/** Painted colour as [r, g, b, a], so hex, hsl() and color-mix() compare equal. */
const rgba = (page: Page, id: string, property: string) =>
  page.locator(`#${id}`).evaluate((el, p) => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.fillStyle = getComputedStyle(el).getPropertyValue(p);
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data];
  }, property);

test("Tailwind utilities override style modifiers", async ({ page }) => {
  await render(page, `adapter: "${shadcn}"`);
  const [r, g, b] = await rgba(page, "outline", "background-color");
  expect(b).toBeGreaterThan(200);
  expect(r).toBeLessThan(80);
  expect(g).toBeLessThan(130);
  expect(await rgba(page, "outline", "color")).toEqual([255, 255, 255, 255]);
  expect(await style(page, "outline", "border-top-style")).toBe("none");
  // and without utilities the modifier still beats the component base
  expect((await rgba(page, "ghost", "background-color"))[3]).toBe(0);
});

test("a plain utility holds through hover; a hover: utility wins", async ({ page }) => {
  await render(page, `adapter: "${shadcn}"`);
  const resting = await rgba(page, "plainbg", "background-color");
  await page.locator("#plainbg").hover();
  expect(await rgba(page, "plainbg", "background-color")).toEqual(resting);
  await page.locator("#hoverbg").hover();
  const [r, , b] = await rgba(page, "hoverbg", "background-color");
  expect(r).toBeGreaterThan(180);
  expect(b).toBeLessThan(80);
});

test("a custom intent is an @utility that sets the --ui-c variables", async ({ page }) => {
  const intent = "@utility intent-info { --ui-c: rgb(0 128 128); --ui-on-c: rgb(255 255 255); }";
  await render(page, `adapter: "${shadcn}"`, intent);
  expect(await rgba(page, "custom", "background-color")).toEqual([0, 128, 128, 255]);
  expect(await rgba(page, "custom", "color")).toEqual([255, 255, 255, 255]);
  await page.locator("#custom").hover();
  const [r, g] = await rgba(page, "custom", "background-color");
  expect(r).toBeLessThan(10);
  expect(g).toBeLessThan(120);
});

test("primary recolours fill, foreground, hover and checkbox", async ({ page }) => {
  await render(page, `adapter: "${shadcn}"; primary: #7c3aed`);
  expect(await rgba(page, "plain", "background-color")).toEqual([124, 58, 237, 255]);
  expect(await rgba(page, "plain", "color")).toEqual([255, 255, 255, 255]);
  expect(await rgba(page, "check", "border-top-color")).toEqual([124, 58, 237, 255]);
  await page.locator("#plain").hover();
  const [r, g, b, a] = await rgba(page, "plain", "background-color");
  expect(a).toBeLessThan(240);
  expect(Math.abs(r! - 124) + Math.abs(g! - 58) + Math.abs(b! - 237)).toBeLessThan(10);
});

test("primary holds in dark mode", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await render(page, `primary: #7c3aed`);
  expect(await rgba(page, "plain", "background-color")).toEqual([124, 58, 237, 255]);
  expect(await rgba(page, "plain", "color")).toEqual([255, 255, 255, 255]);
});

test("hover follows a --ui-primary override", async ({ page }) => {
  await render(page, `adapter: "${shadcn}"`);
  await page.addStyleTag({ content: ":root { --ui-primary: #7c3aed }" });
  await page.locator("#plain").hover();
  const [r, , b] = await rgba(page, "plain", "background-color");
  expect(r).toBeGreaterThan(100);
  expect(b).toBeGreaterThan(220);
});

test("data-ui-theme re-resolves aliases on a themed wrapper", async ({ page }) => {
  await render(page, `adapter: "${shadcn}"`);
  expect(await rgba(page, "unscoped", "background-color")).toEqual(
    await rgba(page, "plain", "background-color"),
  );
  const [r, g, b] = await rgba(page, "scoped", "background-color");
  expect([r, b]).toEqual([0, 0]);
  expect(g).toBeGreaterThan(100);
});
