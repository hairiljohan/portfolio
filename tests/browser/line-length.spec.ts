import { test, expect } from "@playwright/test";

const routes = ["/", "/launch-console.html", "/netswitch.html", "/docksense.html", "/theaterview.html", "/tabula.html", "/logit.html", "/repowatch.html"];

// Body text should wrap at roughly 60-80 characters (VIS-02). Measure each
// text block's rendered width in its own font's `ch` unit.
for (const width of [1280, 1920]) {
  test(`body text lines stay readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      const wide = await page.$$eval("main p, main li, main figcaption, main dd", (elements) =>
        elements.flatMap((el) => {
          if ((el.textContent ?? "").trim().length < 90) return [];
          const probe = document.createElement("span");
          probe.textContent = "0".repeat(20);
          probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
          el.appendChild(probe);
          const ch = probe.getBoundingClientRect().width / 20;
          probe.remove();
          const columns = el.getBoundingClientRect().width / ch;
          return columns > 72 ? [`${Math.round(columns)}ch: ${el.textContent!.trim().slice(0, 40)}`] : [];
        }));
      expect(wide, route).toEqual([]);
    }
  });
}
