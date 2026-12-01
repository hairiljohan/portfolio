import { test, expect } from "@playwright/test";

// Phones should download width variants, not the 1448-3004px originals.
test.describe("responsive images on a 2x phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });

  test("project cards and heroes load a width variant", async ({ page }) => {
    await page.goto("/");
    const covers = page.locator("#showcase img[srcset]");
    expect(await covers.count()).toBeGreaterThan(5);
    for (const img of await covers.all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.currentSrc)).toMatch(/-(800|1600)w\.webp$/);
    }
    for (const route of ["/netswitch.html", "/logit.html", "/tabula.html"]) {
      await page.goto(route);
      const hero = page.locator("main figure img").first();
      await expect.poll(() => hero.evaluate((el: HTMLImageElement) => el.currentSrc), route).toMatch(/-(800|1600)w\.webp$/);
    }
  });
});

test("every srcset candidate exists", async ({ page, request }) => {
  for (const route of ["/", "/netswitch.html", "/docksense.html", "/logit.html", "/repowatch.html", "/tabula.html", "/theaterview.html"]) {
    await page.goto(route);
    const candidates = await page.$$eval("img[srcset]", (imgs) =>
      imgs.flatMap((img) => img.getAttribute("srcset")!.split(",").map((part) => part.trim().split(" ")[0])));
    for (const url of new Set(candidates)) expect((await request.get(url)).ok(), url).toBe(true);
  }
});
