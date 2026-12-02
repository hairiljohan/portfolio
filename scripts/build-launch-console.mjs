import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { minify } from "terser";

const require = createRequire(import.meta.url);
const source = new URL("../demos/launch-console/", import.meta.url);
const output = new URL("../public/interactive/launch-console/", import.meta.url);

// Minifies the demo source in memory. tests/demo-sync.test.mjs compares this
// with the committed output, so the two can't drift apart (LEGACY-06).
export async function renderLaunchConsole() {
  const [html, javascript, css] = await Promise.all(
    ["index.html", "main.js", "styles.css"].map((name) => readFile(new URL(name, source), "utf8")),
  );
  const result = await minify(javascript, { compress: true, mangle: true });
  if (!result.code) throw new Error("Launch Console JavaScript minification produced no output");
  const minifiedCss = execFileSync(process.execPath, [
    require.resolve("csso-cli/bin/csso"),
    "--input", fileURLToPath(new URL("styles.css", source)),
    "--comments", "none",
  ], { encoding: "utf8" });
  return {
    files: {
      "main.min.js": result.code,
      "styles.min.css": minifiedCss,
      "index.html": html.replaceAll("./main.js", "./main.min.js").replaceAll("./styles.css", "./styles.min.css"),
    },
    sizes: [["JavaScript", javascript, result.code], ["CSS", css, minifiedCss]],
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { files, sizes } = await renderLaunchConsole();
  await mkdir(output, { recursive: true });
  await Promise.all([
    ...Object.entries(files).map(([name, contents]) => writeFile(new URL(name, output), contents)),
    copyFile(new URL("favicon.svg", source), new URL("favicon.svg", output)),
  ]);
  for (const [name, before, after] of sizes) {
    const original = Buffer.byteLength(before);
    const minified = Buffer.byteLength(after);
    console.log(`${name}: ${original} → ${minified} bytes (${Math.round((1 - minified / original) * 100)}% smaller)`);
  }
}
