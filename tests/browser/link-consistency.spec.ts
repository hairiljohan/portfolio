import { test, expect } from "@playwright/test";

const routes = ["/", "/launch-console.html", "/netswitch.html", "/docksense.html", "/theaterview.html", "/tabula.html", "/logit.html", "/repowatch.html"];

// The ↗ glyph means "leaves the site"; internal links use → or ↓.
test("the external-link icon only marks links that leave the site", async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    const misuse = await page.$$eval("a", (links) =>
      links
        .filter((a) => a.querySelector(".lucide-arrow-up-right"))
        .filter((a) => a.host === location.host && a.target !== "_blank")
        .map((a) => a.textContent?.trim()));
    expect(misuse, route).toEqual([]);
  }
});

test("contact links are peer buttons and tags share one style", async ({ page }) => {
  await page.goto("/");
  const contact = page.locator("#contact");
  for (const name of [/LinkedIn/, /GitHub/]) await expect(contact.getByRole("link", { name })).toHaveClass(/action-link/);
  const cardTags = page.locator("#showcase ul[aria-label='Technologies']").first();
  await page.goto("/netswitch.html");
  const pageTags = page.locator("main ul[aria-label='Technologies']").first();
  await expect(pageTags).toHaveClass(/tag-list/);
  await page.goto("/");
  await expect(cardTags).toHaveClass(/tag-list/);
});

// Screen-reader users should know before a link opens a new tab (A11Y-04).
test("links that open a new tab say so", async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    for (const link of await page.locator('a[target="_blank"]').all())
      await expect(link, route).toHaveAccessibleName(/\(opens in a new tab\)$/);
  }
});

// At rest the hero CTA shows a solid chevron; a lone tile of dots read as
// a loading spinner. The dotted trail is kept for hover/focus (VIS-04).
test("the hero CTA's resting icon is a solid chevron", async ({ page }) => {
  await page.goto("/");
  const cta = page.locator("#hero").getByRole("link", { name: "View projects" });
  const resting = cta.locator("svg").first();
  await expect(resting.locator("path")).toHaveCount(1);
  await expect(resting.locator("circle")).toHaveCount(0);
});
