import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { pageNames } from "./routes.ts";

const root = new URL("../", import.meta.url);
const pages = pageNames;

// Link unfurlers (Slack, LinkedIn, WhatsApp, iMessage) skip or time out on
// large preview images, so keep every card small and correctly sized.
test("social preview images are small JPEG/PNG files that exist", () => {
  for (const page of pages) {
    const html = readFileSync(new URL(`${page}.html`, root), "utf8");
    const images = [...html.matchAll(/(?:og|twitter):image"\s+content="https:\/\/hairiljohan\.me\/([^"]+)"/g)];
    assert.equal(images.length, 2, `${page}.html should declare og:image and twitter:image`);
    for (const [, url] of images) {
      const size = statSync(new URL(`public/${url}`, root)).size;
      assert.ok(size < 300_000, `${page}.html → ${url} is ${size} bytes`);
    }
  }
});

// Demo videos are click-to-play, but large files still cost mobile data and
// seek time; posters keep the frame meaningful before playback (PERF-05).
test("demo videos are compact and have posters", () => {
  for (const project of ["docksense", "theaterview"]) {
    const size = statSync(new URL(`public/projects/${project}/demo.mp4`, root)).size;
    assert.ok(size < 4_000_000, `${project}/demo.mp4 is ${size} bytes`);
    assert.ok(statSync(new URL(`public/projects/${project}/demo-poster.webp`, root)).size < 150_000);
    const page = readFileSync(new URL(`src/components/${project === "docksense" ? "DockSensePage" : "TheaterViewPage"}.tsx`, root), "utf8");
    assert.match(page, new RegExp(`poster="/projects/${project}/demo-poster\\.webp"`));
  }
  // ProjectVideo passes the poster through to the <video> (REF-04).
  assert.match(readFileSync(new URL("src/components/projects/ProjectVideo.tsx", root), "utf8"), /poster=\{poster\}/);
});

// Project images are WebP so scripts/generate-responsive-images.mjs covers
// them (PNG screenshots were skipped and sent at full size).
test("project images are WebP", () => {
  const dir = new URL("public/projects/", root);
  const images = readdirSync(dir, { recursive: true }).filter((file) => /\.(png|jpe?g|gif|webp)$/i.test(file));
  assert.ok(images.length > 20);
  assert.deepEqual(images.filter((file) => !file.endsWith(".webp")), []);
});

// The build step that keeps Finder metadata out of dist/ (PERF-06).
test("the build strips .DS_Store files at any depth", async () => {
  const { mkdtempSync, mkdirSync, writeFileSync, existsSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { stripDsStore } = await import("../scripts/strip-ds-store.mjs");
  const dir = mkdtempSync(join(tmpdir(), "dist-"));
  mkdirSync(join(dir, "assets/nested"), { recursive: true });
  for (const file of [".DS_Store", "assets/nested/.DS_Store", "index.html"]) writeFileSync(join(dir, file), "x");
  assert.equal(stripDsStore(dir).length, 2);
  assert.equal(existsSync(join(dir, "assets/nested/.DS_Store")), false);
  assert.equal(existsSync(join(dir, "index.html")), true);
});

// A build with --outDir, or a clean checkout without dist/, must not crash in
// the strip step (LEGACY-07).
test("stripping a missing build folder is a no-op", async () => {
  const { stripDsStore } = await import("../scripts/strip-ds-store.mjs");
  assert.deepEqual(stripDsStore("/nonexistent/dist-that-does-not-exist"), []);
});

test("the strip plugin cleans the configured outDir, not a hardcoded dist/", () => {
  const config = readFileSync(new URL("vite.config.ts", root), "utf8");
  assert.match(config, /config\.build\.outDir/);
  assert.doesNotMatch(config, /stripDsStore\(path\.resolve\(__dirname, "dist"\)\)/);
});

// Originals are encoded far heavier than the generated variants, so once a
// capped top variant exists it replaces the original in srcset (PERF-14,
// same rule as srcSetFor in ProjectImage.tsx). The largest file any browser
// can pick stays small. (Pixel-art covers are 1448px and smaller originals
// stay their own largest source.)
test("each wide screenshot's largest srcset candidate is under 100 KB", () => {
  const manifest = JSON.parse(readFileSync(new URL("src/data/responsive-images.json", root), "utf8"));
  for (const [src, { widths, natural }] of Object.entries(manifest)) {
    if (natural <= 1600) continue;
    const top = widths.at(-1);
    const capped = top === natural || top >= 2400;
    assert.ok(capped, `${src} (${natural}px) has a capped top variant`);
    const largest = capped ? src.replace(/\.webp$/, `-${top}w.webp`) : src;
    const size = statSync(new URL(`public${largest}`, root)).size;
    assert.ok(size < 100_000, `${largest} is ${size} bytes`);
  }
});

// Brand logos are shown 26-130px wide; raster files stay within 3x that, so
// phones don't download 400px icons for a 40px slot (PERF-15).
test("raster brand logos are at most 3x their display width", () => {
  const carousel = readFileSync(new URL("src/components/BrandCarousel.tsx", root), "utf8");
  const brands = [...carousel.matchAll(/file: "([^"]+\.png)", width: (\d+)/g)];
  assert.ok(brands.length >= 3);
  for (const [, file, width] of brands) {
    const png = readFileSync(new URL(`public/brands/${file}`, root));
    const natural = png.readUInt32BE(16); // IHDR width
    assert.ok(natural <= 3 * Number(width), `${file} is ${natural}px for a ${width}px slot`);
  }
});
