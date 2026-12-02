// Run from the repository root: node scripts/generate-responsive-images.mjs
// Requires the cwebp CLI (macOS: `brew install webp`).
//
// For every project WebP wider than a target width, writes `<name>-<w>w.webp`
// next to it and records the widths in src/data/responsive-images.json, which
// ProjectImage uses to build srcset. Originals wider than 1600px also get a
// top variant at their width capped at 2400px, which replaces the much
// heavier original in srcset (PERF-14); the original stays the <img> src and
// the input for scripts/generate-social-cards.mjs. Re-running is safe:
// variants are regenerated from the originals.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const WIDTHS = [800, 1600];
const MAX_WIDTH = 2400;
const QUALITY = "80";
// Top variants whose dark wallpaper grain turned blotchy at q80 in the
// PERF-14 visual review; the UI itself was fine at q80.
const TOP_QUALITY = {
  "docksense/usb-devices-dark.webp": "90",
  "logit/blacklist-dark.webp": "90",
  "logit/login-items-dark.webp": "90",
  "logit/settings-dark.webp": "90",
  "netswitch/dns-profiles-dark.webp": "90",
  "netswitch/networks-dark.webp": "90",
  "netswitch/tailscale-dark.webp": "90",
  "repowatch/dashboard-dark.webp": "90",
};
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
  if (natural > WIDTHS.at(-1)) targets.push(Math.min(natural, MAX_WIDTH));
  if (!targets.length) continue;
  for (const target of targets) {
    const out = file.replace(/\.webp$/, `-${target}w.webp`);
    const quality = target > WIDTHS.at(-1) ? TOP_QUALITY[file.slice(root.length + "/projects/".length)] ?? QUALITY : QUALITY;
    execFileSync("cwebp", ["-quiet", "-q", quality, "-resize", String(target), "0", file, "-o", out]);
  }
  manifest[`/${file.slice(root.length + 1)}`] = { widths: targets, natural };
}

writeFileSync("src/data/responsive-images.json", `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`${Object.keys(manifest).length} images, ${Object.values(manifest).reduce((n, { widths }) => n + widths.length, 0)} variants`);
