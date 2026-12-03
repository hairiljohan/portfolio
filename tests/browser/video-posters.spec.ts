import { test, expect } from "@playwright/test";

for (const [route, label] of [
  ["/docksense.html", "DockSense docking and undocking demonstration"],
  ["/theaterview.html", "TheaterView YouTube walkthrough"],
] as const) {
  test(`${route} video shows a loaded poster before playback`, async ({ page, request }) => {
    await page.goto(route);
    const video = page.getByLabel(label);
    const poster = await video.getAttribute("poster");
    expect(poster).toMatch(/demo-poster\.webp$/);
    const response = await request.get(poster!);
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toContain("image/webp");
  });
}
