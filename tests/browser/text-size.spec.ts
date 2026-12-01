import { test, expect } from "@playwright/test";

const routes = ["/", "/launch-console.html", "/netswitch.html", "/docksense.html", "/theaterview.html", "/tabula.html", "/logit.html", "/repowatch.html", "/404.html"];

// Text on phones should never drop below 13px (VIS-03). Checks every element
// that renders its own text in the page body (the Launch Console iframe is
// a separate document and isn't included).
test.use({ viewport: { width: 375, height: 812 } });

test("no visible text is smaller than 13px", async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    const small = await page.$$eval("body *", (elements) =>
      elements
        .filter((el) => [...el.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()))
        .filter((el) => el.getClientRects().length && !el.closest(".sr-only, [aria-hidden='true']"))
        .filter((el) => parseFloat(getComputedStyle(el).fontSize) < 13)
        .map((el) => `${getComputedStyle(el).fontSize} ${el.textContent!.trim().slice(0, 30)}`));
    expect(small, route).toEqual([]);
  }
});
