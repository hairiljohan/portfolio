import { test, expect } from "@playwright/test";

// Main home sections share one h2 size so the work isn't the smallest
// heading on the page (VIS-01). The logo-strip label and the closing
// "Let's connect." display heading are deliberate exceptions.
test("home section headings share the standard h2 size", async ({ page }) => {
  await page.goto("/");
  const size = (id: string) => page.locator(`#${id}`).evaluate((el) => getComputedStyle(el).fontSize);
  const about = await size("about-title");
  for (const id of ["skills-title", "interests-title", "work-title"]) expect(await size(id), id).toBe(about);
});
