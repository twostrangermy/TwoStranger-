import { expect, test } from "@playwright/test";

const pages = ["/", "/how-it-works", "/safety", "/privacy", "/terms", "/help", "/contact", "/about", "/login", "/register"];

for (const path of pages) {
  test(`${path} loads on a phone without sideways scrolling`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}
