import { test, expect } from "@playwright/test";

const routes = ["/", "/launch-console.html", "/netswitch.html", "/docksense.html", "/theaterview.html", "/tabula.html", "/logit.html", "/repowatch.html"];

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

// Every visible link and button in the page content must be hittable across
// at least 44px vertically (the touch guideline; WCAG 2.5.8 needs 24px),
// checked by probing what a tap 21px above and below the centre would hit.
for (const route of routes) {
  test(`touch targets are at least 44px tall on ${route}`, async ({ page }) => {
    await page.goto(route);
    const small = await page.evaluate(async () => {
      const failures: string[] = [];
      const targets = [...document.querySelectorAll<HTMLElement>("main a[href], main button, footer a[href]")]
        .filter((el) => !el.closest("[aria-hidden='true'], [inert]") && el.getClientRects().length && getComputedStyle(el).visibility !== "hidden");
      for (const el of targets) {
        el.scrollIntoView({ block: "center", inline: "center" });
        await new Promise(requestAnimationFrame);
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0 || r.right < 0 || r.left > innerWidth) continue;
        const x = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 1);
        const y = r.top + r.height / 2;
        const hits = [y - 21, y + 21].map((py) => document.elementFromPoint(x, py));
        if (!hits.every((hit) => hit && (hit === el || el.contains(hit) || hit.closest("a, button") === el)))
          failures.push(`${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40)} (${Math.round(r.height)}px)`);
      }
      return failures;
    });
    expect(small).toEqual([]);
  });
}

// The sticky header takes less of a phone screen (and of a 200%-zoomed
// window) while keeping 44px targets (VIS-05).
test("the phone header is compact and keeps 44px targets", async ({ page }) => {
  await page.goto("/");
  const header = await page.getByRole("banner").boundingBox();
  expect(header!.height).toBeLessThanOrEqual(64);
  for (const target of [page.getByRole("link", { name: "Hairil Johan, home" }), page.getByRole("button", { name: "Menu", exact: true })]) {
    const box = await target.boundingBox();
    expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(44);
  }
});
