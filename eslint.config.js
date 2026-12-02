import js from "@eslint/js";
import tseslint from "typescript-eslint";
import hooks from "eslint-plugin-react-hooks";
import globals from "globals";
export default tseslint.config(
  {
    ignores: [
      "dist/**",
      "public/interactive/launch-console/**",
      ".agents/**",
      ".claude/**",
      ".superpowers/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  // Each file gets the globals of where it runs (LEGACY-05): browser code
  // can't use Node globals, and Node tooling can't use the DOM.
  { files: ["src/**", "public/*.js", "demos/**"], languageOptions: { globals: globals.browser } },
  { files: ["scripts/**", "*.config.{js,ts}", "tests/*.{mjs,ts}"], languageOptions: { globals: globals.node } },
  // Browser specs and the Playwright-driven generators run in Node but pass
  // callbacks into the page.
  {
    files: ["tests/browser/**", "scripts/generate-social-cards.mjs", "scripts/generate-favicons.mjs"],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { "react-hooks": hooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
    },
  },
);
