import path from "path";
import { stripDsStore } from "./scripts/strip-ds-store.mjs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(() => {
  let outDir = path.resolve(__dirname, "dist");
  return {
    // Multi-page app: unknown URLs 404 in dev and preview, like production,
    // instead of silently serving the home page.
    appType: "mpa" as const,
    server: {
      port: 3000,
      host: "0.0.0.0",
    },
    plugins: [
      react(),
      {
        // Vite copies public/ wholesale, including macOS Finder metadata.
        // Git ignores .DS_Store, but a local build uploaded by hand would not.
        // Strip the folder this build wrote to, so `--outDir` builds are
        // cleaned too and never touch the repo's own dist/ (LEGACY-07).
        name: "strip-ds-store",
        apply: "build",
        configResolved(config) {
          outDir = path.resolve(config.root, config.build.outDir);
        },
        closeBundle() {
          stripDsStore(outDir);
        },
      },
    ],
    build: {
      target: "es2020",
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, "index.html"),
          launchConsole: path.resolve(__dirname, "launch-console.html"),
          dockSense: path.resolve(__dirname, "docksense.html"),
          repoWatch: path.resolve(__dirname, "repowatch.html"),
          logit: path.resolve(__dirname, "logit.html"),
          tabula: path.resolve(__dirname, "tabula.html"),
          theaterView: path.resolve(__dirname, "theaterview.html"),
          netSwitch: path.resolve(__dirname, "netswitch.html"),
          notFound: path.resolve(__dirname, "404.html"),
        },
        output: {
          manualChunks: {
            // The whole React runtime, including the client renderer, so its
            // hash survives app-only deploys and returning visitors keep it
            // cached (PERF-11). "react-dom" alone is just a small shim.
            "vendor-react": ["react", "react-dom", "react-dom/client", "scheduler"],
          },
        },
      },
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
  };
});
