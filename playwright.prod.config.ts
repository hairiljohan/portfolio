import { defineConfig } from "@playwright/test";

// Smoke tests against the production build (LEGACY-08). The main config runs
// on the dev server, which can't show chunking, the lazy Motion chunk, the
// generated demo or build-step bugs. `vite preview` doesn't apply vercel.json,
// so headers and redirects still need the post-deploy checks in README.md.
export default defineConfig({
  testDir: "./tests/browser",
  testMatch: ["not-found.spec.ts", "launch-console.spec.ts", "lazy-motion.spec.ts", "meta.spec.ts", "hero-preload.spec.ts"],
  outputDir: "/tmp/portfolio-test-results-prod",
  fullyParallel: true,
  use: { baseURL: "http://127.0.0.1:4173", reducedMotion: "reduce" },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: {
    command: "npm run build && npx vite preview --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
