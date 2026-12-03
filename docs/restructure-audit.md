# Portfolio restructure audit: duplication, layout, unused code and unused files

Date: 3 December 2026 · Branch: `portfolio-redesign` · Audited at `2f74c9d` · Status: all 3 findings implemented (see Implementation status).

**Scope:** what `docs/code-audit.md` (audited at `578ffe0`) missed, plus everything that changed in the 43 commits since (`git log 578ffe0..HEAD`, 106 files in `git diff --stat 578ffe0`). It covers restructuring (duplication across the project pages, folder layout, unused exports, CSS, tokens and dependencies, bundle effects) and unused files (every tracked file). Out of scope: `dist/`, `node_modules/`, local tooling (`.agents/`, `.claude/`, `.superpowers/`, `skills-lock.json`), copy, content, visual design, and the vendored `src/components/arc/` and `src/components/beui/` code that the code audit chose to keep.

**Decisions not reopened** (from the code audit, re-checked only where it set a trigger):
- PERF-03 (b), SEO-01, SYS-01's literals, CMP-01's hero CTA, the Arc integration's ~54 KB.
- **Generating the 9 HTML heads from a template.** The code audit said to revisit this "if shared-head edits keep recurring". Since `578ffe0`, 1 of 43 commits edited 3 or more heads (`b1b4878`, PERF-13's preloads). The trigger isn't met.
- **Data-driving the pages from `projects.ts`.** Still true: see "What was checked and is fine".
- **Moving `*Page.tsx` into a subfolder.** The brief's example. It would touch 28 relative imports in the 7 page components and NotFoundPage plus 8 entry imports, and nothing depends on it. The code audit's ~38-edit estimate holds, so this stays rejected.
- The "Kept despite looking legacy" list and section 5 ("Vendored code: unused but kept").

## Implementation status (3 December 2026)

All 3 findings are implemented on `portfolio-redesign`, each in its own commit with its ID. Nothing was pushed, merged or deployed. Before each commit, `npm test`, `npm run lint`, `npm run typecheck` and `npm run build` passed. After the batch, `npm run test:prod` and the full `npm run test:browser` ran (results below).

| ID | Commit | Outcome |
| --- | --- | --- |
| RS-01 | `8e3d9fd` | `vite.config.ts` builds every root `*.html` file. Lines: `vite.config.ts` +8/−11, `site-structure.test.mjs` +5/−15, `bundle-budget.test.mjs` `main` → `index`. The build emits the same 9 pages and 187 files, every chunk keeps its byte size, and the shared chunks keep their hashes (`mountPage-iyptvUPh`, `vendor-react-BVLNjmx3`). "Adding a project" step 3 lost the `vite.config.ts` edit |
| RS-02 | `ebd4787` | README steps 2 and 4 now cover the hero preload, and the closing sentence says only `npm run test:browser` checks it |
| UNUSED-01 | `9f01de3` | `READMEs/` (holding only `PUSH.md`) was moved to the macOS Trash rather than deleted, so it can still be restored from there. The commit removes its 3 `.gitignore` lines (comment, rule, blank line) |

### Before and after

| Measure | Before (`2f74c9d`) | After (`9f01de3`) |
| --- | --: | --: |
| Shared app chunk (`mountPage`) | 71.58 KB / 26.27 KB gz | 71.58 KB / 26.27 KB gz (same hash) |
| React runtime (`vendor-react`) | 222.38 KB / 68.95 KB gz | 222.38 KB / 68.95 KB gz (same hash) |
| Home entry | `main` 23.92 KB / 8.95 KB gz | `index` 23.92 KB / 8.95 KB gz |
| Build output | 187 files, 9 HTML pages | 187 files, 9 HTML pages |
| Manual edits to add a project | 5 listed steps, incl. a `vite.config.ts` input; the hero preload unlisted | 5 listed steps, no `vite.config.ts` edit; the hero preload listed |
| Code and test lines (`vite.config.ts`, `site-structure.test.mjs`) | 92 | 79 (−13) |
| Unit tests | 41 | 40: the "every root HTML file is a Vite build input" test is gone, since the config now guarantees it |
| Browser tests | 278 (the code audit's last count) | 278/278 on the second full run; 40/40 production-build smoke tests |

**Browser-suite flakes:** the first full run after the batch had 276/278 pass. Both failures were in Chromium:
- `project-carousel.spec.ts:51`, the carousel timing test the code audit already lists as flaky under CPU load;
- `responsive-images.spec.ts:75`, which compares the rendered width with `sizes` while resizing from 360 to 700 px.

Each passed 5/5 alone, and the whole suite passed 278/278 on a second run. Neither touches anything these commits changed: Playwright runs on the dev server, which doesn't read `rollupOptions.input`.

## How this was checked

| Check | Result |
| --- | --- |
| `git status` at start | Clean, HEAD `2f74c9d` |
| `npm test` | 41/41 pass |
| `npm run lint`, `npm run typecheck` | Pass, no output |
| `npm run test:browser` / `test:prod` | Not run: this audit changed no code. Run them after each implementation batch |
| Production build | `npx vite build --outDir <scratch>`, never the repo's `dist/`. Chunk table below |
| Bundle attribution | A scratch script running Vite's `build()` with a `generateBundle` hook that lists each chunk's modules by rendered length |
| Proposed changes | RS-01 was prototyped in a scratch copy (`git archive HEAD`) and built. Its numbers come from that build |
| Unused exports | Every `export` in site-owned `src/` searched by name across `src/`, `tests/`, `scripts/` and the root configs |
| CSS Modules | A scratch script compared every class in all 22 `*.module.css` files with the `styles.x` / `styles["x"]` reads in their importers |
| Global CSS and tokens | Every class in `src/styles/*.css` searched in TSX and HTML. Every custom property defined in `src/styles/` and `arc/foundation.css` (72) checked for a `var()` read in `src/`, `demos/` and the HTML |
| Dependencies | Each package in `package.json` traced to an import, a config or a script. `npm ls --all` and `npm prune --dry-run` report nothing extraneous |
| Unused files | Every `git ls-files` path outside the exclusions, searched as an import, a string path (`.ts`, `.tsx`, `.css` `url()`, `.html`, `vercel.json`, `sitemap.xml`, `scripts/`, `tests/`) and as a path assembled at runtime (below) |

### Baseline bundle at `2f74c9d`

| Chunk | Raw | Gzip | Loaded by |
| --- | --: | --: | --- |
| `vendor-react` | 222.38 KB | 68.95 KB | Every page (long-cached) |
| `mountPage` (JS / CSS) | 71.58 / 17.97 KB | 26.27 / 4.68 KB | Every page |
| `main` (JS / CSS) | 23.92 / 12.07 KB | 8.95 / 3.26 KB | Home |
| `motion-features` | 67.30 KB | 22.11 KB | Every page, after first paint |
| `tooltip`, `single-value`, `animate-lazy` | 56.87 / 36.28 / 19.19 KB | 20.34 / 14.45 / 7.34 KB | On demand (PERF-09, PERF-10) |
| `ProjectImage` / `ScreenshotFolder` / `ProjectShell` | 7.73 / 6.46 / 2.28 KB | 2.49 / 2.68 / 1.00 KB | Home + projects / folder pages / projects |
| Page entries | 0.92–10.97 KB | 0.50–4.04 KB | Their own page |
| Whole build | 187 files, 14.5 MB on disk, 9 HTML pages | | |

These match the code audit's "After" column (`mountPage` 26.27 KB gz, `main` 8.95 KB gz, `vendor-react` 68.95 KB gz), so nothing has grown since.

## 1. Executive summary

- **The code audit holds up.** In the 43 commits since `578ffe0`, nothing was left behind: no orphaned file, export, CSS class, token or dependency. That includes the Featured work removal (`191e329`) and the 18 new `-2400w`/top variants.
- **There is no duplication worth extracting.** Across the 7 project page components (334 non-blank lines), the only repeated content line is `media={<ProjectFigure image={project.cover ?? project.image} priority />}`, on 2 pages. Every other repeated line is an import or JSX syntax. The 9 four-line entry files in `src/pages/` are what lets Vite split each page's code, so they stay.
- **Two small restructuring findings, both about "Adding a project":**
  - RS-01: Vite's build inputs can come from the root HTML files. That removes one manual step and two test assertions that exist only to guard it. The bundle is byte-identical.
  - RS-02: since PERF-13, a project head also needs a hero preload, and the README's steps don't say so. A copied head passes `npm test` and then preloads another project's hero.
- **One unused file:** `READMEs/PUSH.md` (UNUSED-01). It's local and gitignored, not tracked, and its steps contradict the README's deploy rules.
- **Total if all three are done:** "Adding a project" goes from 5 listed steps with a hidden sixth to 5 complete steps. About 11 lines go from `vite.config.ts` and `tests/site-structure.test.mjs`, one `.gitignore` entry goes, and the shipped bytes don't change.

## 2. Findings

Severity: **Medium** / **Low**. Effort: S (< 1 h) / M (half-day). Type: **Defect** (wrong or broken) or **Opinion**. Confidence: High (verified by build, test or exhaustive search) / Medium.

### Summary table

| ID | Area | Sev. | Effort | Type | Conf. | Issue | Evidence of benefit |
| --- | --- | --- | :-: | --- | --- | --- | --- |
| RS-02 | Docs | Low | S | Defect | High | "Adding a project" omits the hero preload that PERF-13 added | A hidden step becomes a listed one; a copied head can't silently preload the wrong hero |
| RS-01 | Build config | Low | S | Opinion | High | `vite.config.ts` lists the 9 HTML inputs by hand | 1 step fewer when adding a project; −11 lines; 2 guard assertions become unnecessary; bytes unchanged |
| UNUSED-01 | Local file | Low | S | Opinion | High | `READMEs/PUSH.md` (gitignored) gives push steps that contradict the README | −1 `.gitignore` entry; no conflicting instructions in the working tree |

There are no High or Medium findings.

### RS-02 · "Adding a project" doesn't mention the hero preload · Low · S · Defect · High

- *Files:* `README.md` ("Adding a project", steps 2 and 4); every project head's `<link rel="preload" as="image">`, added in `b1b4878` (PERF-13).
- *Evidence:*
  - Step 2 says to copy a project head "and update the values `tests/meta.test.mjs` checks". `meta.test.mjs` deliberately leaves the preload out: `as="image"` is in its `varying` pattern, so it compares neither preload against anything.
  - A head copied from, say, `netswitch.html` therefore passes `npm test` while preloading NetSwitch's hero at `fetchpriority="high"`. That's 51–78 KB at 2400w, plus the new page's own hero, which then isn't preloaded.
  - Only `tests/browser/hero-preload.spec.ts` catches it, and only in `npm run test:browser` or `test:prod`. The README's "`npm test` fails if…" sentence doesn't mention it.
  - The preload's `imagesrcset` lists the `-800w`/`-1600w`/`-2400w` variants, which don't exist until step 4's generator runs. So step 2 is too early to write it anyway.
- *Change:* in step 4, after the generators, add a sentence along these lines: "Then point the hero preloads in `<id>.html` at the new hero. Copy its `srcset` and `sizes`, keep one preload per theme only if it has a dark variant, and use the poster for a video hero. `npm run test:browser` checks them (`hero-preload.spec.ts`)." Mention the preload in step 2's "copy a project head" too, so it isn't left pointing at the source project.
- *Not proposed:* a unit test that rebuilds the preload from `responsive-images.json`. `srcSetFor` lives in a `.tsx` file that Node's type stripping can't import. Duplicating its rule in a test would add a third copy of the same logic, and the browser spec already checks the real behaviour (the image downloads once).
- *Risk:* none. Docs only.
- *Test:* none needed. Follow the steps against a scratch `<id>.html` if you want to check the wording.

### RS-01 · Derive Vite's build inputs from the root HTML files · Low · S · Opinion · High

- *Files:* `vite.config.ts:36-46` (9 hand-written `input` entries); `tests/site-structure.test.mjs:11,18,25-29`; `tests/bundle-budget.test.mjs:34-35`; `README.md` "Adding a project" step 3.
- *Evidence:*
  - Each new project needs a hand-added `input` line. REF-01's test exists to catch a forgotten line, because the dev server serves an HTML file that `vite build` omits, which 404s in production. The code audit listed deriving the input as optional, and it wasn't done.
  - Prototype in a scratch copy: `input: Object.fromEntries(readdirSync(__dirname).filter((f) => f.endsWith(".html")).map((f) => [path.basename(f, ".html"), path.resolve(__dirname, f)]))`. It builds the same 187 files and the same 9 HTML pages, and every JS chunk has the same byte size.
  - Only the entry chunk names change: `main` → `index`, `notFound` → `404`, `launchConsole` → `launch-console`, `dockSense`/`netSwitch`/`repoWatch`/`theaterView` → lowercase ids. `logit` and `tabula` keep theirs.
  - `mountPage`, `vendor-react`, `ProjectImage`, `ProjectShell`, `ScreenshotFolder` and `motion-features` keep their hashes, so returning visitors keep them cached.
- *Benefit:*
  - "Adding a project" step 3 shrinks to "Add the URL to `public/sitemap.xml`". There's one manual touch fewer, and the build can't miss a page.
  - `vite.config.ts` goes from 11 input lines to 7 (2 of them a comment) plus 1 import, net −3.
  - `site-structure.test.mjs` loses the `viteConfig` read, the per-project "vite.config.ts builds" assertion and the 5-line "every root HTML file is a Vite build input" test. Each one becomes true by construction. That's about −8 lines.
  - `README.md`'s "`npm test` fails if the HTML entry, build input, …" sentence loses "build input".
- *Change:*
  - Apply the prototype above, with a one-line comment.
  - Rename `chunk("main")` to `chunk("index")` in `bundle-budget.test.mjs`.
  - Drop the now-redundant assertions and update the README steps and the sentence above.
  - Keep the per-project `${id}.html exists` assertion: that file is now also what puts the page in the build.
- *Risk:* any `*.html` at the repository root becomes a page. Today `git ls-files` has exactly the 9 pages there, and Vercel builds only committed files. A stray untracked root HTML file would ship only from a hand-run local build.
- *Test:* `npm test` (bundle budgets and site structure), `npm run test:prod` (built pages), and a scratch build comparing chunk sizes with the baseline table above.

### UNUSED-01 · `READMEs/PUSH.md` contradicts the deploy rules · Low · S · Opinion · High

- *Files:* `READMEs/PUSH.md` (local, 88 B); `.gitignore:67-68` (`# Instructions` / `READMEs/PUSH.md`).
- *Evidence:*
  - The file is gitignored and has never been committed: `git log --all -- READMEs/PUSH.md` is empty. That makes it the only reason `READMEs/` still exists.
  - Its full content is a heading followed by `git status`, `git add .`, `git commit -m "Update site"` and `git push`. That conflicts with the README's "Deploying" section in three ways:
    - It doesn't name a branch. On `main`, `git push` is a production deployment, and the README says to merge into `main` only when a release is requested, with a merge commit.
    - `git add .` stages everything rather than one change per commit.
    - It drops the commit conventions this repository uses: one ID per commit and the attribution lines.
  - Nothing references it: no import, path, script or test. The code audit's LEGACY-10 table left it "as is" because it's local, so this finding exists only because the brief asked for it.
- *Change:*
  - Delete `READMEs/PUSH.md` and the then-empty `READMEs/` folder locally. That's no commit, because neither is tracked.
  - Remove the two `.gitignore` lines in one commit.
  - Alternative: keep the file and replace its steps with "See README.md → Deploying". That would need no commit.
- *Risk:* git can't restore an untracked file. Its six lines are quoted above, which is the whole content.
- *Test:* `git status --ignored` no longer lists `READMEs/`.

## 3. Deletion manifest

| File | Size | Finding | How it was proven unused | Public URL |
| --- | --: | --- | --- | --- |
| `READMEs/PUSH.md` | 88 B | UNUSED-01 | Untracked and gitignored (`git check-ignore` → `.gitignore:68`), never committed. No reference in any tracked file except that ignore line | Not served |
| `.gitignore` lines 67–68 | 2 lines | UNUSED-01 | Their only target is the file above | — |

Lines removed, not files: `vite.config.ts` input list and the `site-structure.test.mjs` assertions (RS-01). Nothing is moved.

**Untracked junk, report only:** 5 `.DS_Store` files are back (root, `public/`, `src/`, `src/components/`, `src/components/beui/`) since LEGACY-14 cleaned them up. Finder recreates them. They're gitignored, and the build's `strip-ds-store` step removes them from the output, so there's nothing to do.

## 4. What was checked and is fine

- **Project page duplication:**
  - The 7 page components share only imports, JSX syntax and one `media={…}` line on RepoWatch and TheaterView. A shared component would save 1 line per page.
  - The 9 entry files (36 lines) must stay separate for code splitting. Folding `mountPage()` into each page component would also break React Fast Refresh, because a module that renders on import re-mounts on every edit.
  - Heads: see "Decisions not reopened".
- **`LaunchConsolePage` imports `ProjectShell.module.css`** for `.demo`/`.demoActions`, the only cross-component CSS Module import in site-owned code. Those rules are 482 B raw, 111 B gzip, inside `ProjectShell-*.css`, so the 6 other project pages download them unused. A separate module would add a file to save 111 B, so it isn't proposed.
- **Unused exports:**
  - Every site-owned export is imported somewhere, except two that are used only in their own file and cost no bytes: `MOBILE_MAX_WIDTH` (`src/utils/breakpoints.ts`, builds `DESKTOP_MEDIA_QUERY`) and `projectIds` (`tests/routes.ts`, builds `pageNames`). Removing the `export` keyword gains nothing.
  - `srcSetFor` is exported for `tests/assets.test.mjs`, and `toThemeMode`/`isDarkTheme` for `tests/theme-init.test.mjs`.
- **CSS Modules:** all 12 site-owned modules match their TSX. No class is defined but never read, and no `styles.x` lacks a class. The script's only hits were `url(…png)`/`url(…svg)` and `:global(.dark)`, which aren't classes.
- **Global CSS:**
  - Every class in `src/styles/` is used: `.container`, `.section`, `.text-link`, `.action-link`, `.action-link.secondary`, `.hit-area`, `.tag-list`, `.sr-only`, `.skip-link`.
  - `base.css` styles `select` and `h4`, and neither element exists today. They're two selector-list entries of a few bytes each, so they aren't worth an edit.
- **Tokens:**
  - All 72 custom properties in `src/styles/` and `arc/foundation.css` are read through `var()`.
  - The only `var()` reads without a definition in `src/` are `--radix-tooltip-content-transform-origin` (set by Radix) and the vendored `--icon-morph-like`.
- **Dependencies:**
  - Every package in `dependencies` and `devDependencies` is used:
    - `clsx` by `beui/lib/utils.ts`;
    - `csso-cli` (via `require.resolve`) and `terser` by `scripts/build-launch-console.mjs`;
    - `@playwright/test` by both Playwright generators;
    - `@axe-core/playwright` by the accessibility spec;
    - `globals`, `@eslint/js`, `typescript-eslint` and `eslint-plugin-react-hooks` by `eslint.config.js`;
    - `@types/node` by `tsconfig.node.json`.
  - Nothing is extraneous in the lockfile.
- **Bundles:**
  - No module appears in two chunks.
  - `projects.ts` and the 31-entry image manifest share the `ProjectImage` chunk (2.49 KB gz) with the component that needs them.
  - The `.woff` font fallbacks are emitted (3 × ~31 KB) but never requested, as the code audit recorded.
- **Images:**
  - All 106 tracked `public/projects/` files are referenced from shipping code: 35 originals plus 2 videos and 2 posters by string path, and the 67 `-Nw.webp` variants through `srcSetFor` (`src.replace(".webp", "-<w>w.webp")` for each width in `responsive-images.json`).
  - All 31 manifest keys exist and are referenced. Every manifest width has a tracked file, and every tracked `-Nw` file is in the manifest.
  - The 4 originals not in the manifest (`netswitch/menu*`, `theaterview/settings*`) are narrower than 800 px, so the generator skips them.
  - `docksense/usb-devices-1616w` and `-dark-1704w` sit next to a `-1600w` variant on purpose: they replace the heavy original as the top candidate (PERF-14's recorded departure).
- **Other public files:**
  - `brands/*` are read through the `/brands/${file}` template in `BrandCarousel.tsx`; all 11 are listed there.
  - `cursors/*` through `cursor.css`, `paper-plane.svg` through `Header.module.css` and `generate-favicons.mjs`, and `social-card-light.jpg` through `index.html`.
  - `social/<id>.jpg` through each head (and `site-structure.test.mjs`), and the favicons and `apple-touch-icon.png` through all 9 heads and the demo.
  - `robots.txt` is fetched by convention, and `theme-init.js` by every head.
- **Generated outputs:**
  - `public/interactive/launch-console/` is used, because its generator runs in `npm run build` and `tests/demo-sync.test.mjs` guards it.
  - `public/social/` and the variants are used, because their generators read live data (`PROJECTS`, `public/projects`).
  - `responsive-images.json` is imported by `ProjectImage.tsx`.
- **`scripts/`:** all six files are used. `build-launch-console.mjs` is used by `build:demo` and `demo-sync.test.mjs`, `strip-ds-store.mjs` and its `.d.mts` by `vite.config.ts` and `assets.test.mjs`, and the three generators are documented in the README and still match the data.
- **`demos/`:** `demos/launch-console/*` is the demo source, and its README matches the build script.
- **`docs/`:**
  - `README.md`, `security-headers.md`, `project-cover-artwork.md` and the Arc and beUI READMEs reference no missing path.
  - The missing paths in `code-audit.md` (deleted files) and `ux-audit.md` (screenshots never committed) are historical records.
  - `docs/archive/` is kept on purpose (DEAD-07, LEGACY-11).
- **Tests:** every `tests/*.test.mjs` runs under `npm test`, every spec under Playwright, and `tests/routes.ts` is imported by 13 files.
- **Configs:**
  - `tsconfig.*`, `eslint.config.js`, both Playwright configs and `vercel.json` reference only files that exist.
  - The generic `.gitignore` template lines (`dist-ssr`, `lerna-debug.log*`, editor files) cost nothing, so they're left.
- **Since `578ffe0`:**
  - `191e329` removed `FeaturedWork` cleanly: no token, class, image or test was left without a user.
  - `LazyTooltip.tsx`, `ProjectVideo.tsx`, `analytics.ts` and `arc/button/animate-lazy.ts` each have exactly one importer.
- **Sitemap generation, considered and not proposed:** a Vite plugin that writes `sitemap.xml` from `PROJECTS` would remove one more step. But it adds about 15 lines of build code, plus a dev-server route, to replace one hand-written line per project that `site-structure.test.mjs` already enforces.

## 5. Not verified

- `npm run test:browser` and `npm run test:prod` at `2f74c9d`, before any change. Both ran after the batch (see Implementation status).
- ~~RS-01 on a Vercel deployment.~~ Confirmed on 3 December 2026: a manual preview of `29e9f2d` built the 9 pages with the same chunk hashes as the local build (`index-CqP1DDZk`, `mountPage-iyptvUPh`, `vendor-react-BVLNjmx3`), and every page returned 200. See the code audit's "Not verified" for the full post-deploy checks.
