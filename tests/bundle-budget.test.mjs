import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { build } from "vite";

// Size budgets for the production bundle, so a stray static import can't
// quietly put a library back on every page's critical path.
const outDir = mkdtempSync(join(tmpdir(), "budget-"));
await build({ logLevel: "silent", build: { outDir, emptyOutDir: true } });
const assets = readdirSync(join(outDir, "assets"));
const chunk = (name) => {
  const file = assets.find((f) => f.startsWith(`${name}-`) && f.endsWith(".js"));
  assert.ok(file, `${name} chunk exists`);
  const bytes = readFileSync(join(outDir, "assets", file));
  return { raw: bytes.length, gzip: gzipSync(bytes).length };
};
test.after(() => rmSync(outDir, { recursive: true, force: true }));

// The React runtime is one long-cached chunk (PERF-11).
test("vendor-react holds the React DOM client renderer", () => {
  assert.ok(chunk("vendor-react").raw > 150_000, `vendor-react is ${chunk("vendor-react").raw} bytes`);
});

// Motion's imperative animate() stays out of the shared app chunk; the Arc
// Button loads it on demand (PERF-09).
test("the shared app chunk stays small", () => {
  assert.ok(chunk("mountPage").gzip < 30_000, `mountPage is ${chunk("mountPage").gzip} bytes gzipped`);
});

// The carousel tooltip (Radix + floating-ui) loads after first paint (PERF-10).
test("the home page entry stays small", () => {
  assert.ok(chunk("index").gzip < 12_000, `index is ${chunk("index").gzip} bytes gzipped`);
});
