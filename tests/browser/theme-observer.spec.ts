import { test, expect } from "@playwright/test";

// Theme-aware images share one MutationObserver instead of one each (CODE-02).
test("theme-aware images share a single class observer and still swap", async ({ page }) => {
  await page.addInitScript(() => {
    const Original = window.MutationObserver;
    (window as unknown as { classObservers: number }).classObservers = 0;
    // Count live observers: StrictMode (dev) subscribes, unsubscribes and
    // resubscribes, which legitimately disconnects and recreates one.
    window.MutationObserver = class extends Original {
      watchingClass = false;
      observe(target: Node, options?: MutationObserverInit) {
        if (target === document.documentElement && options?.attributeFilter?.includes("class") && !this.watchingClass) {
          this.watchingClass = true;
          (window as unknown as { classObservers: number }).classObservers++;
        }
        super.observe(target, options);
      }
      disconnect() {
        if (this.watchingClass) (window as unknown as { classObservers: number }).classObservers--;
        this.watchingClass = false;
        super.disconnect();
      }
    };
  });
  await page.goto("/netswitch.html");
  const themedImages = await page.locator("main img[src*='dns-profiles'], main img[src*='menu']").count();
  expect(themedImages).toBeGreaterThan(1);
  expect(await page.evaluate(() => (window as unknown as { classObservers: number }).classObservers)).toBe(1);
  await page.getByRole("group", { name: "Color theme" }).getByRole("button", { name: "Dark", exact: true }).click();
  await expect(page.locator("main img").first()).toHaveAttribute("src", /-dark\.webp$/);
});
