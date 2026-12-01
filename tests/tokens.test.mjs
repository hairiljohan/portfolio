import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// All CSS, including the vendored Arc and beUI components, uses the tokens in
// src/styles/tokens.css. Excluded: the token files themselves, and the
// @property registrations, which need literal initial values.
const src = new URL("../src/", import.meta.url).pathname;
const tokenFiles = /styles\/(tokens|theme-transition)\.css$|components\/arc\/foundation\.css$/;
const files = readdirSync(src, { recursive: true }).filter((file) => file.endsWith(".css") && !tokenFiles.test(file));
const owned = files.filter((file) => !/(^|\/)(arc|beui)\//.test(file));

const declarations = (file) =>
  [...readFileSync(join(src, file), "utf8").matchAll(/([\w-]+)\s*:\s*([^;{}]+)/g)]
    .map(([, property, value]) => ({ property, value: value.trim() }));
const offenders = (list, predicate) =>
  list.flatMap((file) => declarations(file).filter(predicate).map(({ property, value }) => `${file}: ${property}: ${value}`));

test("CSS has no hardcoded colours (alpha masks excepted)", () => {
  assert.deepEqual(offenders(files, ({ property, value }) =>
    !/mask/.test(property) && /#[0-9a-f]{3,8}\b|rgba?\(/i.test(value)), []);
});

test("type sizes and rem spacing use the scale (fluid clamp() values excepted)", () => {
  const scaled = /^(margin|padding|gap|row-gap|column-gap|inset)([\w-]*)$|^font-size$/;
  assert.deepEqual(offenders(files, ({ property, value }) =>
    scaled.test(property) && !/clamp\(|calc\(/.test(value) && /(^|[\s(,])-?\d*\.?\d+rem\b/.test(value)), []);
  assert.deepEqual(offenders(files, ({ property, value }) =>
    property === "font-size" && /\d(px|rem|em)\b/.test(value) && !/clamp\(/.test(value)), []);
});

test("radii use the scale", () => {
  assert.deepEqual(offenders(files, ({ property, value }) =>
    property === "border-radius" && /\b[1-9]\d*px\b/.test(value) && !/calc\(/.test(value)), []);
});

test("portfolio CSS durations use motion tokens", () => {
  // Vendored timings coupled to JS constants (e.g. in-view-title's 2.4s
  // fallback = FALLBACK_MS) and spinner/reduced-motion internals are exempt.
  assert.deepEqual(offenders(owned, ({ property, value }) =>
    /^(transition|animation)([\w-]*)$/.test(property) && /\b\d+m?s\b/.test(value) && !/none !important/.test(value)), []);
});

// Overrides of vendored components use className + the zero-specificity
// :where() base rules instead of !important. The only exceptions are the
// reduced-motion kill switch and the [hidden] reset.
test("portfolio CSS does not use !important", () => {
  const found = owned.flatMap((file) =>
    readFileSync(join(src, file), "utf8").split("\n")
      .map((line, index) => ({ line: line.trim(), number: index + 1 }))
      .filter(({ line }) => line.includes("!important"))
      .filter(({ line }) => !/(animation|transition): none !important;/.test(line))
      .filter(() => file !== "styles/reset.css")
      .map(({ line, number }) => `${file}:${number}: ${line}`));
  assert.deepEqual(found, []);
});
