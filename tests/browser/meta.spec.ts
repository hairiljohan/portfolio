import { test, expect } from "@playwright/test";

test("hydration does not duplicate or rewrite preview tags", async ({ page }) => {
  for (const route of ["/", "/netswitch.html", "/tabula.html"]) {
    await page.goto(route);
    await expect(page.locator("main")).toBeVisible();
    expect(await page.locator('meta[property^="twitter:"]').count(), route).toBe(0);
    for (const selector of ['meta[name="twitter:title"]', 'meta[property="og:title"]', 'meta[name="description"]'])
      expect(await page.locator(selector).count(), `${route} ${selector}`).toBe(1);
  }
});
