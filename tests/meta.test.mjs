import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Each entry's static <head> is the only metadata source (crawlers and link
// unfurlers don't run JavaScript), so it must be complete and unambiguous.
const root = new URL("../", import.meta.url);
const pages = ["index", "launch-console", "netswitch", "docksense", "theaterview", "tabula", "logit", "repowatch"];
const count = (html, pattern) => (html.match(pattern) ?? []).length;
const content = (html, attr, key) =>
  html.match(new RegExp(`${attr}="${key}"\\s+content="([^"]*)"`))?.[1];

test("every page declares each preview tag exactly once with the right attribute", () => {
  for (const page of pages) {
    const html = readFileSync(new URL(`${page}.html`, root), "utf8");
    assert.equal(count(html, /property="twitter:/g), 0, `${page}: Twitter tags use name=`);
    for (const key of ["og:type", "og:url", "og:title", "og:description", "og:image", "og:image:alt"])
      assert.equal(count(html, new RegExp(`property="${key}"`, "g")), 1, `${page}: ${key}`);
    for (const key of ["twitter:card", "twitter:url", "twitter:title", "twitter:description", "twitter:image", "twitter:image:alt"])
      assert.equal(count(html, new RegExp(`name="${key}"`, "g")), 1, `${page}: ${key}`);
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    assert.equal(content(html, "property", "og:title"), title, `${page}: og:title matches <title>`);
    assert.equal(content(html, "name", "twitter:title"), title, `${page}: twitter:title matches <title>`);
    assert.equal(content(html, "property", "og:description"), content(html, "name", "description"), `${page}: descriptions agree`);
  }
});

// The body font is preloaded from each page's HTML so it downloads with the
// CSS instead of after it; Vite rewrites the href to the same hashed file.
test("every page preloads the regular Inter weight", () => {
  for (const page of [...pages, "404"]) {
    const html = readFileSync(new URL(`${page}.html`, root), "utf8");
    assert.match(html, /<link rel="preload" as="font" type="font\/woff2" href="\/node_modules\/@fontsource\/inter\/files\/inter-latin-400-normal\.woff2" crossorigin \/>/, page);
  }
});

// Each project previews with its own card (scripts/generate-social-cards.mjs),
// so shared links aren't indistinguishable (PERF-01).
test("every page has its own preview image", () => {
  const images = pages.map((page) => content(readFileSync(new URL(`${page}.html`, root), "utf8"), "property", "og:image"));
  assert.equal(new Set(images).size, pages.length);
  for (const page of pages.filter((page) => page !== "index"))
    assert.equal(content(readFileSync(new URL(`${page}.html`, root), "utf8"), "property", "og:image"), `https://hairiljohan.me/social/${page}.jpg`);
});
