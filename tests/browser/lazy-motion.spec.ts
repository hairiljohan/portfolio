import { test, expect } from "@playwright/test";
import { projectCount } from "../routes.ts";

// Motion's animation features load in their own chunk after first paint
// (PERF-03). The page must be usable before it arrives, and animated
// content must still finish revealing once it does.
test.use({ reducedMotion: "no-preference" });

test("the page works while animation features are still loading", async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/motion-features/, async (route) => { await held; await route.continue(); });

  // In a production build WebKit holds the load event for the pending chunk,
  // so don't wait for it: the point is that the page works before it arrives.
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Hairil Johan");
  await page.getByRole("link", { name: "View projects" }).click();
  await expect(page).toHaveURL(/#showcase$/);
  await page.getByRole("button", { name: "Next projects" }).click();
  await expect(page.locator("#showcase")).toContainText(`1–2 of ${projectCount - 1}`);

  release();
  const lastWord = page.locator("#introduction span span").last();
  await expect.poll(() => lastWord.evaluate((el) => getComputedStyle(el).opacity), { timeout: 10_000 }).toBe("1");
});

// LazyMotion runs in strict mode, so any remaining full `motion.*` component
// throws during render; every other browser test would fail on it.
