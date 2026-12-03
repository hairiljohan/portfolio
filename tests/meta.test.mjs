import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pageNames } from "./routes.ts";

// Each entry's static <head> is the only metadata source (crawlers and link
// unfurlers don't run JavaScript), so it must be complete and unambiguous.
const root = new URL("../", import.meta.url);
const pages = pageNames;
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

// Tags that repeat a value must agree with each other, so a hand edit that
// misses one copy fails here instead of shipping (REF-03).
const head = (page) => readFileSync(new URL(`${page}.html`, root), "utf8");
const canonical = (html) => html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1];

test("repeated head values agree on every page", () => {
  for (const page of pages) {
    const html = head(page);
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    assert.equal(content(html, "name", "title"), title, `${page}: name="title" matches <title>`);
    assert.equal(content(html, "name", "twitter:description"), content(html, "property", "og:description"), `${page}: twitter/og description`);
    assert.equal(content(html, "name", "twitter:image"), content(html, "property", "og:image"), `${page}: twitter/og image`);
    assert.equal(content(html, "name", "twitter:image:alt"), content(html, "property", "og:image:alt"), `${page}: twitter/og image alt`);
    assert.equal(content(html, "property", "og:url"), canonical(html), `${page}: og:url matches canonical`);
    assert.equal(content(html, "name", "twitter:url"), canonical(html), `${page}: twitter:url matches canonical`);
  }
});

// Five of a project head's six values come from src/data/projects.ts; only
// the meta description is written for the page. Renaming a project or editing
// a cover's alt text must update the head too.
test("project heads match the project data", async () => {
  const { PROJECTS } = await import("../src/data/projects.ts");
  for (const { id, title, category, link, cover, image } of PROJECTS) {
    const html = head(id);
    assert.equal(html.match(/<title>([^<]+)<\/title>/)[1], `${title} - Hairil Johan`, `${id}: <title>`);
    assert.equal(canonical(html), `https://hairiljohan.me${link}`, `${id}: canonical`);
    assert.equal(content(html, "property", "og:image"), `https://hairiljohan.me/social/${id}.jpg`, `${id}: og:image`);
    assert.equal(content(html, "property", "og:image:alt"), `${title} (${category}): ${(cover ?? image).alt}`, `${id}: og:image:alt`);
    assert.match(html, new RegExp(`<script type="module" src="/src/pages/${id}\\.tsx"></script>`), `${id}: entry script`);
  }
});

// Everything else in the head (favicons, theme colour, font preload, styles,
// the pre-paint theme script, image size, card type) is identical on every
// page, so a shared-head change that misses one entry fails here.
test("shared head tags are identical on every page", () => {
  const varying = /rel="canonical"|name="(title|description|twitter:(url|title|description|image|image:alt))"|property="og:(url|title|description|image|image:alt)"|type="module"|as="image"/;
  const shared = (page) =>
    [...head(page).matchAll(/<(meta|link|script)\b[^>]*>/g)]
      .map(([tag]) => tag.replace(/\s+/g, " "))
      .filter((tag) => !varying.test(tag));
  const reference = shared("index");
  assert.ok(reference.length >= 12, `found ${reference.length} shared tags`);
  for (const page of pages) assert.deepEqual(shared(page), reference, page);
});
