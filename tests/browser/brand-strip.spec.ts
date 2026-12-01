import { test, expect } from "@playwright/test";

test.describe("brand strip with full motion on touch", () => {
  test.use({ reducedMotion: "no-preference", hasTouch: true, viewport: { width: 390, height: 844 } });

  test("can be paused and resumed (WCAG 2.2.2)", async ({ page }) => {
    await page.goto("/");
    const track = page.locator("[aria-label='Brand logos'] > div");
    const state = () => track.evaluate((el) => getComputedStyle(el).animationPlayState);
    expect(await state()).toBe("running");

    const pause = page.getByRole("button", { name: "Pause logo animation" });
    await expect(pause).toHaveAttribute("aria-pressed", "false");
    await pause.tap();
    const play = page.getByRole("button", { name: "Play logo animation" });
    await expect(play).toHaveAttribute("aria-pressed", "true");
    expect(await state()).toBe("paused");

    await play.tap();
    await expect(page.getByRole("button", { name: "Pause logo animation" })).toBeVisible();
    expect(await state()).toBe("running");
  });

  test("the moving strip is not a keyboard tab stop", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("group", { name: "Brand logos" })).not.toHaveAttribute("tabindex");
  });
});

test("reduced motion shows a static, keyboard-scrollable strip without a toggle", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: /logo animation/ })).toHaveCount(0);
  const strip = page.getByRole("group", { name: "Brand logos" });
  await expect(strip).toHaveAttribute("tabindex", "0");
  expect(await strip.locator("> div").evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
});

test("no non-link text is underlined like a link", async ({ page }) => {
  await page.goto("/");
  const underlined = await page.$$eval("main *", (elements) =>
    elements
      .filter((el) => !el.closest("a") && getComputedStyle(el).textDecorationLine.includes("underline"))
      .map((el) => el.textContent?.trim()));
  expect(underlined).toEqual([]);
});

// The ARIA "carousel" role description promises slide controls; the logo
// strip is a marquee with only a pause toggle (A11Y-07).
test("the logo strip is not announced as a carousel", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("section[aria-labelledby='brands-title']")).not.toHaveAttribute("aria-roledescription");
});
