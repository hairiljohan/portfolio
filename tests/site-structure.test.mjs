import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { PROJECTS } from "../src/data/projects.ts";

// Tie each project to everything it needs (REF-01). vite.config.ts builds
// every root HTML file, so the entry existing is what puts it in the build.
const root = new URL("../", import.meta.url);
const sitemap = readFileSync(new URL("public/sitemap.xml", root), "utf8");

for (const { id, link } of PROJECTS) {
  test(`project "${id}" has an entry, sitemap URL, page file and social card`, () => {
    assert.equal(link, `/${id}.html`, "link matches the id");
    assert.ok(existsSync(new URL(`${id}.html`, root)), `${id}.html exists`);
    assert.ok(sitemap.includes(`<loc>https://hairiljohan.me/${id}.html</loc>`), `sitemap lists ${id}.html`);
    assert.ok(existsSync(new URL(`src/pages/${id}.tsx`, root)), `src/pages/${id}.tsx exists`);
    assert.ok(existsSync(new URL(`public/social/${id}.jpg`, root)), `public/social/${id}.jpg exists`);
  });
}
