import { test, expect } from "@playwright/test";

const projectRoutes = [
  "/launch-console.html",
  "/netswitch.html",
  "/docksense.html",
  "/theaterview.html",
  "/tabula.html",
  "/logit.html",
  "/repowatch.html",
];

test.use({ viewport: { width: 390, height: 844 } });

// Images arrive late on slow connections; their boxes must already be
// reserved so nothing below them moves (CLS "good" is < 0.1).
for (const route of ["/", ...projectRoutes]) {
  test(`images reserve their space before loading on ${route}`, async ({ page }) => {
    await page.route(/\.(webp|png|jpe?g)$/, async (request) => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      await request.continue();
    });
    await page.addInitScript(() => {
      (window as unknown as { imageShift: number }).imageShift = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean; sources: { node?: Node }[] }[]) {
          if (!entry.hadRecentInput && entry.sources.some((source) => source.node?.nodeName === "IMG"))
            (window as unknown as { imageShift: number }).imageShift += entry.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (window as unknown as { imageShift: number }).imageShift)).toBeLessThan(0.01);
  });
}
