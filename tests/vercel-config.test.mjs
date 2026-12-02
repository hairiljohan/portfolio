import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

// vercel.json isn't exercised by vite preview or the browser tests, so check
// the rules that matter here. Verify the live headers after each deploy (see
// README.md).
const root = new URL("../", import.meta.url);
const config = JSON.parse(readFileSync(new URL("vercel.json", root), "utf8"));
const headersFor = (source) => config.headers.find((rule) => rule.source === source)?.headers ?? [];

// Pushes to the redesign branch must not deploy on their own (README.md).
test("automatic deployments stay off for portfolio-redesign", () => {
  assert.equal(config.git?.deploymentEnabled?.["portfolio-redesign"], false);
});

// Vite content-hashes everything it writes to /assets/, so those files can be
// cached for a year instead of revalidated on every view (PERF-12).
test("hashed build assets are cached as immutable, and nothing else is", () => {
  const cache = headersFor("/assets/(.*)").find((header) => header.key === "Cache-Control");
  assert.equal(cache?.value, "public, max-age=31536000, immutable");
  const immutable = config.headers.filter((rule) => rule.headers.some((header) => /immutable/.test(header.value)));
  assert.deepEqual(immutable.map((rule) => rule.source), ["/assets/(.*)"]);
  // public/assets/ would merge unhashed files into that folder.
  assert.equal(existsSync(new URL("public/assets", root)), false, "public/assets/ must not exist");
});

// Headers live only in vercel.json. A Netlify-style public/_headers is ignored
// by Vercel, drifts from vercel.json and was served publicly (LEGACY-01).
test("there is no second headers file", () => {
  assert.equal(existsSync(new URL("public/_headers", root)), false);
});

// Only current, necessary headers (LEGACY-03): X-XSS-Protection is deprecated
// (OWASP: don't set it), interest-cohort is no longer a recognised feature,
// and nothing loads images or fonts from other origins or data: URLs.
test("security headers are current and the CSP is tight", () => {
  const all = headersFor("/(.*)");
  const value = (key) => all.find((header) => header.key === key)?.value ?? "";
  assert.equal(all.some((header) => header.key === "X-XSS-Protection"), false);
  assert.doesNotMatch(value("Permissions-Policy"), /interest-cohort/);
  const csp = value("Content-Security-Policy");
  assert.match(csp, /img-src 'self';/);
  assert.match(csp, /font-src 'self';/);
  assert.match(csp, /frame-ancestors 'self'/);
  assert.doesNotMatch(csp, /\bhttps:(?!\/\/)|\bdata:/);
});

// Old links to the retired landing page keep working, including the bare
// folder URL with a trailing slash, which the wildcard rule misses (LEGACY-09).
test("every old landing page URL redirects to the Launch Console demo", () => {
  const sources = config.redirects.map((rule) => rule.source);
  const slash = sources.indexOf("/landingpage/");
  assert.ok(slash >= 0 && slash < sources.indexOf("/landingpage/:path*"), "/landingpage/ comes before the wildcard");
  assert.equal(config.redirects[slash].destination, "/interactive/launch-console/");
  assert.ok(config.redirects.every((rule) => rule.permanent));
  // Redirect targets exist in the build.
  for (const { destination } of config.redirects) {
    const file = destination.replace(/:path\*$/, "").replace(/\/$/, "/index.html").replace(/^\//, "");
    assert.ok(existsSync(new URL(file.startsWith("interactive") ? `public/${file}` : file, root)), destination);
  }
});

// The deprecated `builds` form overrode the project's build settings; the
// build is now declared directly (LEGACY-02).
test("the build is declared without the legacy builds property", () => {
  assert.equal(config.builds, undefined);
  assert.equal(config.framework, "vite");
  assert.equal(config.buildCommand, "npm run build");
  assert.equal(config.outputDirectory, "dist");
});
