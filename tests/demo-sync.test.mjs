import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderLaunchConsole } from "../scripts/build-launch-console.mjs";

// public/interactive/launch-console/ is generated from demos/launch-console/
// but committed, because `npm run dev` and the browser tests serve it as is.
// Fail when someone edits the source without running `npm run build:demo`
// (or edits the generated files directly) (LEGACY-06).
test("the committed Launch Console build matches demos/launch-console", async () => {
  const { files } = await renderLaunchConsole();
  const output = new URL("../public/interactive/launch-console/", import.meta.url);
  for (const [name, expected] of Object.entries(files))
    assert.equal(readFileSync(new URL(name, output), "utf8"), expected, `${name} is stale: run npm run build:demo`);
  assert.equal(
    readFileSync(new URL("favicon.svg", output), "utf8"),
    readFileSync(new URL("../demos/launch-console/favicon.svg", import.meta.url), "utf8"),
  );
});
