import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Portfolio-owned CSS must use the tokens in src/styles/tokens.css.
// Vendored Arc and beUI sources keep their own upstream values.
const src = new URL("../src/", import.meta.url).pathname;
const owned = readdirSync(src, { recursive: true })
  .filter((file) => file.endsWith(".css"))
  .filter((file) => !/(^|\/)(arc|beui)\//.test(file))
  .filter((file) => !/styles\/(tokens|theme-transition)\.css$/.test(file));

const declarations = (file) =>
  [...readFileSync(join(src, file), "utf8").matchAll(/([\w-]+)\s*:\s*([^;{}]+)/g)]
    .map(([, property, value]) => ({ property, value }));

test("component CSS has no hardcoded colours", () => {
  const offenders = owned.flatMap((file) =>
    declarations(file)
      .filter(({ value }) => /#[0-9a-f]{3,8}\b|rgba?\(/i.test(value))
      .map(({ property, value }) => `${file}: ${property}: ${value.trim()}`));
  assert.deepEqual(offenders, []);
});

test("spacing and type sizes use the scale (fluid clamp() values excepted)", () => {
  const scaled = /^(margin|padding|gap|row-gap|column-gap)([\w-]*)$|^font-size$/;
  const offenders = owned.flatMap((file) =>
    declarations(file)
      .filter(({ property, value }) => scaled.test(property) && !/clamp\(|calc\(/.test(value) && /\d*\.?\d+rem\b/.test(value))
      .map(({ property, value }) => `${file}: ${property}: ${value.trim()}`));
  assert.deepEqual(offenders, []);
});

// Overrides of vendored components use className + the zero-specificity
// :where() base rules instead of !important. The only exceptions are the
// reduced-motion kill switch and the [hidden] reset.
test("portfolio CSS does not use !important", () => {
  const offenders = owned.flatMap((file) =>
    readFileSync(join(src, file), "utf8").split("\n")
      .map((line, index) => ({ line: line.trim(), number: index + 1 }))
      .filter(({ line }) => line.includes("!important"))
      .filter(({ line }) => !/(animation|transition): none !important;/.test(line))
      .filter(() => file !== "styles/reset.css")
      .map(({ line, number }) => `${file}:${number}: ${line}`));
  assert.deepEqual(offenders, []);
});
