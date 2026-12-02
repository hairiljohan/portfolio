import { test, expect } from "@playwright/test";
import { pageRoutes } from "../routes.ts";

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
  for (const route of pageRoutes) {
    await page.goto(route);
    const candidates = await page.$$eval("img[srcset]", (imgs) =>
      imgs.flatMap((img) => img.getAttribute("srcset")!.split(",").map((part) => part.trim().split(" ")[0])));
    for (const url of new Set(candidates)) expect((await request.get(url)).ok(), url).toBe(true);
  }
});

// Closed screenshot folders show ~90px thumbnails; they should load the
// smallest variant, and the open gallery the large one (PERF-08).
test.describe("screenshot folder thumbnails on a 2x desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });

  for (const [route, title] of [["/netswitch.html", "Networks and Tailscale"], ["/logit.html", null]] as const) {
    test(`thumbnails load the 800w variant and the gallery a larger one on ${route}`, async ({ page }) => {
      await page.goto(route);
      const trigger = title
        ? page.getByRole("button", { name: `${title} 2 images Open gallery`, exact: true })
        : page.getByRole("button", { name: /Open gallery$/ }).first();
      await trigger.scrollIntoViewIfNeeded();
      const thumbnails = trigger.locator("img");
      expect(await thumbnails.count()).toBeGreaterThan(0);
      for (const img of await thumbnails.all())
        await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.currentSrc)).toMatch(/-800w\.webp$/);
      await trigger.click();
      const first = page.getByRole("dialog").getByRole("img").first();
      await expect.poll(() => first.evaluate((el: HTMLImageElement) => el.currentSrc)).not.toMatch(/-800w\.webp$/);
    });
  }
});

// Desktop heroes at 2x pick the capped 2400w variant, not the original
// (PERF-14).
test.describe("project heroes on a 2x desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });

  test("load the capped top variant", async ({ page }) => {
    for (const route of ["/netswitch.html", "/logit.html", "/repowatch.html"]) {
      await page.goto(route);
      const hero = page.locator("main figure img").first();
      await expect.poll(() => hero.evaluate((el: HTMLImageElement) => el.currentSrc), route).toMatch(/-2400w\.webp$/);
    }
  });
});

// The featured image's sizes must match its rendered width on phones, or a 3x
// phone downloads the original instead of the 800w variant (PERF-16).
test.describe("featured image sizes on phones", () => {
  test.use({ deviceScaleFactor: 3 });

  test("sizes matches the rendered width from 360 to 700px", async ({ page }) => {
    for (const width of [360, 390, 430, 500, 600, 700]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const img = page.locator("#showcase > article img").first();
      const [rendered, sized] = await img.evaluate((el: HTMLImageElement) => {
        const media = el.sizes.split(", ").map((part) => part.match(/^(\(.+?\)) (.+)$/));
        const match = media.find((entry) => entry && matchMedia(entry[1]).matches);
        const probe = document.createElement("div");
        probe.style.width = match ? match[2] : "0";
        document.body.append(probe);
        const result = [el.getBoundingClientRect().width, probe.getBoundingClientRect().width];
        probe.remove();
        return result;
      });
      expect(Math.abs(rendered - sized), `${width}px: rendered ${rendered}, sizes ${sized}`).toBeLessThan(2);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect.poll(() => page.locator("#showcase > article img").first().evaluate((el: HTMLImageElement) => el.currentSrc)).toMatch(/-800w\.webp$/);
  });
});
