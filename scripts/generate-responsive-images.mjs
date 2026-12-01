// Run from the repository root: node scripts/generate-responsive-images.mjs
// Requires the cwebp CLI (macOS: `brew install webp`).
//
// For every project WebP wider than a target width, writes `<name>-<w>w.webp`
// next to it and records the widths in src/data/responsive-images.json, which
// ProjectImage uses to build srcset. Originals are kept as the largest source.
// Re-running is safe: variants are regenerated from the originals.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const WIDTHS = [800, 1600];
const QUALITY = "80";
const root = "public";
const manifest = {};

// Read the canvas width from the WebP header (lossy VP8, lossless VP8L or
// extended VP8X), so no extra image tool is needed.
const width = (file) => {
  const b = readFileSync(file);
  const chunk = b.toString("ascii", 12, 16);
  if (chunk === "VP8 ") return b.readUInt16LE(26) & 0x3fff;
  if (chunk === "VP8L") return 1 + (((b[22] & 0x3f) << 8) | b[21]);
  if (chunk === "VP8X") return 1 + b.readUIntLE(24, 3);
  throw new Error(`Unrecognised WebP chunk ${chunk} in ${file}`);
};

const originals = readdirSync(join(root, "projects"), { recursive: true })
  .filter((file) => file.endsWith(".webp") && !/-\d+w\.webp$/.test(file) && !file.includes("poster"))
  .map((file) => join(root, "projects", file))
  .sort();

for (const file of originals) {
  const natural = width(file);
  const targets = WIDTHS.filter((target) => target < natural);
  if (!targets.length) continue;
  for (const target of targets) {
    const out = file.replace(/\.webp$/, `-${target}w.webp`);
    execFileSync("cwebp", ["-quiet", "-q", QUALITY, "-resize", String(target), "0", file, "-o", out]);
  }
  manifest[`/${file.slice(root.length + 1)}`] = { widths: targets, natural };
}

writeFileSync("src/data/responsive-images.json", `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`${Object.keys(manifest).length} images, ${Object.values(manifest).reduce((n, { widths }) => n + widths.length, 0)} variants`);
