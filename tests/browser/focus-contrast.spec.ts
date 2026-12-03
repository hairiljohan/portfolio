import { test, expect, type Locator } from "@playwright/test";

// WCAG 1.4.11: a focus indicator needs 3:1 against the colour next to it.
// The ring is drawn outside (or just inside) the element, so compare it with
// the nearest opaque background behind the element itself.
async function focusRingContrast(target: Locator) {
  await target.focus();
  return target.evaluate((element) => {
    const parse = (value: string) => (value.match(/[\d.]+/g) ?? []).map(Number);
    const luminance = ([r, g, b]: number[]) => {
      const channel = (v: number) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };
    const style = getComputedStyle(element);
    if (style.outlineStyle === "none") return 0;
    const ring = parse(style.outlineColor);
    // An inset ring sits on the element's own background.
    let node: Element | null = parseFloat(style.outlineOffset) < 0 ? element : element.parentElement;
    let background = [255, 255, 255];
    while (node) {
      const [r, g, b, a = 1] = parse(getComputedStyle(node).backgroundColor);
      if (a === 1 && getComputedStyle(node).backgroundColor !== "rgba(0, 0, 0, 0)") { background = [r, g, b]; break; }
      node = node.parentElement;
    }
    const [hi, lo] = [luminance(ring), luminance(background)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`focus rings reach 3:1 on every surface (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/");
    const targets: [string, Locator][] = [
      ["contact button on surface", page.locator("#contact").getByRole("link", { name: /LinkedIn/ })],
      ["contact secondary button on surface", page.locator("#contact").getByRole("link", { name: /GitHub/ })],
      ["carousel arrow", page.getByRole("button", { name: "Next projects" })],
      ["theme segment", page.getByRole("group", { name: "Color theme" }).getByRole("button").first()],
      ["hero link", page.getByRole("link", { name: /Get in touch/ })],
    ];
    for (const [name, target] of targets) {
      expect(await focusRingContrast(target), name).toBeGreaterThanOrEqual(3);
    }
    await page.goto("/docksense.html");
    const demo = page.locator("#docksense-demo");
    expect(await focusRingContrast(demo.getByRole("checkbox")), "demo checkbox on surface").toBeGreaterThanOrEqual(3);
    expect(await focusRingContrast(demo.getByRole("slider")), "demo slider on surface").toBeGreaterThanOrEqual(3);
  });
}
