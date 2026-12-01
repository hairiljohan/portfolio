import { test, expect } from "@playwright/test";

// Vercel serves dist/404.html for unknown paths; the dev server (appType
// "mpa") returns 404 too instead of falling back to the home page.
test("the 404 page offers a way back into the site", async ({ page }) => {
  await page.goto("/404.html");
  await expect(page).toHaveTitle("Page not found - Hairil Johan");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page doesn’t exist.");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.getByRole("navigation", { name: "Main" })).toBeAttached();
  await page.getByRole("link", { name: "See all projects" }).click();
  await expect(page).toHaveURL(/\/#showcase$/);
});

test("unknown URLs are not served the home page", async ({ request }) => {
  const response = await request.get("/does-not-exist.html");
  expect(response.status()).toBe(404);
});
