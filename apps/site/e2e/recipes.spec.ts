import { expect, test } from "@playwright/test";

for (const width of [360, 768, 1280]) {
  test(`recipes fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/recipes/");
    await expect(page.locator(".recipe-frame")).toHaveCount(4);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("changing the skin restyles every preview", async ({ page }) => {
  await page.goto("/recipes/");
  await page.getByRole("radio", { name: "radix" }).click();
  await expect(page).toHaveURL(/adapter=radix/);
  for (const frame of await page.locator(".recipe-frame").all()) {
    await expect(frame.contentFrame().locator("link")).toHaveAttribute("href", "/adapters/radix.css");
  }
});
