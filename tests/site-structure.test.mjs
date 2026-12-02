import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { PROJECTS } from "../src/data/projects.ts";

// A page missing from vite.config.ts still works on the dev server (and so in
// every browser test) but isn't emitted by `vite build`, so it would 404 in
// production. Tie each project to everything it needs (REF-01).
const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const viteConfig = read("vite.config.ts");
const sitemap = read("public/sitemap.xml");

for (const { id, link } of PROJECTS) {
  test(`project "${id}" has an entry, build input, sitemap URL, page file and social card`, () => {
    assert.equal(link, `/${id}.html`, "link matches the id");
    assert.ok(existsSync(new URL(`${id}.html`, root)), `${id}.html exists`);
    assert.ok(viteConfig.includes(`"${id}.html"`), `vite.config.ts builds ${id}.html`);
    assert.ok(sitemap.includes(`<loc>https://hairiljohan.me/${id}.html</loc>`), `sitemap lists ${id}.html`);
    assert.ok(existsSync(new URL(`src/pages/${id}.tsx`, root)), `src/pages/${id}.tsx exists`);
    assert.ok(existsSync(new URL(`public/social/${id}.jpg`, root)), `public/social/${id}.jpg exists`);
  });
}

test("every root HTML file is a Vite build input", () => {
  const entries = readdirSync(root).filter((file) => file.endsWith(".html"));
  assert.ok(entries.length >= PROJECTS.length + 2);
  for (const entry of entries) assert.ok(viteConfig.includes(`"${entry}"`), `vite.config.ts builds ${entry}`);
});
