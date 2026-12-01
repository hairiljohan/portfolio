import { test, expect } from "@playwright/test";

// WebKit doesn't match :focus-visible on radios moved with arrow keys, so the
// demos' scenario buttons lost their focus ring in Safari (WCAG 2.4.7).
test("demo radios show a focus ring after arrow-key navigation", async ({ page }) => {
  await page.goto("/netswitch.html");
  const scenario = page.locator("#netswitch-demo input[type=radio]").first();
  await scenario.focus();
  await page.keyboard.press("ArrowRight");
  const focusedLabel = page.locator("#netswitch-demo label:has(input:focus)");
  await expect(focusedLabel).toHaveCSS("outline-style", "solid");

  await page.goto("/docksense.html");
  const dock = page.locator("#docksense-demo input[type=radio]").first();
  await dock.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#docksense-demo input[type=radio]:focus")).toHaveCSS("outline-style", "solid");
});

test("clicking a scenario with the mouse doesn't leave a focus ring", async ({ page }) => {
  await page.goto("/netswitch.html");
  await page.locator("#netswitch-demo label").nth(1).click();
  await expect(page.locator("#netswitch-demo label").nth(1)).toHaveCSS("outline-style", "none");
});
