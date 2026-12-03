import { test, expect } from "@playwright/test";
import { projectRoutes } from "../routes.ts";

// Each project head preloads its hero image so it downloads with the HTML
// instead of after the JavaScript renders it (PERF-13). The preload must ask
// for exactly what the hero <img> will use, or the image downloads twice.
for (const colorScheme of ["light", "dark"] as const) {
  for (const route of projectRoutes) {
    test(`${route} preloads its ${colorScheme} hero exactly once`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      const requests: string[] = [];
      page.on("request", (request) => {
        if (request.resourceType() === "image") requests.push(new URL(request.url()).pathname);
      });
      await page.goto(route);
      const figure = page.locator("main figure").first();
      const preload = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLLinkElement>('link[rel="preload"][as="image"]')]
          .filter((link) => !link.media || matchMedia(link.media).matches)
          .map((link) => ({ href: link.getAttribute("href"), srcset: link.getAttribute("imagesrcset"), sizes: link.getAttribute("imagesizes") })));
      expect(preload, "one preload applies").toHaveLength(1);
      const video = figure.locator("video");
      let hero: string;
      if (await video.count()) {
        hero = (await video.getAttribute("poster"))!;
        expect(preload[0].href).toBe(hero);
      } else {
        const img = figure.locator("img").first();
        expect(preload[0].srcset).toBe(await img.getAttribute("srcset"));
        expect(preload[0].sizes).toBe(await img.getAttribute("sizes"));
        await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.currentSrc)).toBeTruthy();
        hero = new URL(await img.evaluate((el: HTMLImageElement) => el.currentSrc)).pathname;
      }
      await page.waitForLoadState("networkidle");
      expect(requests.filter((url) => url === hero), hero).toHaveLength(1);
    });
  }
}
