import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(() => {
  return {
    // Multi-page app: unknown URLs 404 in dev and preview, like production,
    // instead of silently serving the home page.
    appType: "mpa" as const,
    server: {
      port: 3000,
      host: "0.0.0.0",
    },
    plugins: [react()],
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
            "vendor-react": ["react", "react-dom"],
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
