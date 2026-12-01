import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const routes = [
  "/",
  "/launch-console.html",
  "/netswitch.html",
  "/docksense.html",
  "/theaterview.html",
  "/tabula.html",
  "/logit.html",
  "/repowatch.html",
  "/404.html",
];

// Scroll to the bottom and back so in-view animations have run and lazy
// content has rendered before scanning.
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 30));
    }
    scrollTo(0, document.body.scrollHeight);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    scrollTo(0, 0);
  });
}

for (const reducedMotion of ["reduce", "no-preference"] as const)
  for (const theme of ["light", "dark"] as const)
    test(`accessible pages in ${theme} theme with ${reducedMotion} motion`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.emulateMedia({ colorScheme: theme, reducedMotion });
      for (const route of routes) {
        await page.goto(route);
        if (reducedMotion === "no-preference") await scrollThrough(page);
        const results = await new AxeBuilder({ page })
          .exclude("iframe")
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
          .analyze();
        expect(
          results.violations,
          `${route}: ${JSON.stringify(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`,
        ).toEqual([]);
      }
    });
