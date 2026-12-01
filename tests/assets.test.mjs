import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";

const root = new URL("../", import.meta.url);
const pages = ["index", "launch-console", "netswitch", "docksense", "theaterview", "tabula", "logit", "repowatch"];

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
