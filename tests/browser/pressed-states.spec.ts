import { test, expect } from "@playwright/test";

// Links give feedback while pressed, like the Arc buttons do (INT-01).
test("links and button-style links show a pressed state", async ({ page }) => {
  await page.goto("/");
  const pressed = async (name: RegExp, property: "opacity" | "transform") => {
    const link = page.getByRole("link", { name }).first();
    await link.scrollIntoViewIfNeeded();
    const before = await link.evaluate((el, prop) => getComputedStyle(el)[prop], property);
    const box = (await link.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    const during = await link.evaluate((el, prop) => getComputedStyle(el)[prop], property);
    await page.mouse.up();
    return { before, during };
  };
  const button = await pressed(/^LinkedIn/, "transform");
  expect(button.during).not.toBe(button.before);
  const text = await pressed(/^Get in touch/, "opacity");
  expect(text.during).toBe("0.7");
  const nav = await pressed(/^About$/, "opacity");
  expect(nav.during).toBe("0.7");
});
