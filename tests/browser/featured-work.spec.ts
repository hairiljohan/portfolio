import { test, expect } from "@playwright/test";

test.describe("phones", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });

  test("project links appear on the first screen", async ({ page }) => {
    await page.goto("/");
    const section = page.getByRole("region", { name: "Featured work" });
    await expect(section).toBeVisible();
    const box = await section.getByRole("list").boundingBox();
    expect(box!.y).toBeLessThan(812);
    const links = section.getByRole("list").getByRole("link");
    await expect(links).toHaveCount(3);
    for (const link of await links.all()) await expect(link).toHaveAttribute("href", /^\/\w[\w-]*\.html$/);
    await links.first().tap();
    await expect(page).toHaveURL(/\.html$/);
  });
});

test("desktop keeps the original layout without the shortcut row", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Featured work" })).toHaveCount(0);
});
