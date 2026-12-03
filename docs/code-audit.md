# Portfolio code audit: performance, dead code, legacy files and refactoring

Date: 2 December 2026 · Branch: `portfolio-redesign` · Audited at `578ffe0` · Status: all findings implemented (see Implementation status).

**Scope:** performance, dead code, legacy files and config, and whether a refactor is needed. Out of scope: everything that `docs/ux-audit.md` marks fixed (unless it has regressed), the decisions listed below, copy and content, visual design, and local tooling (`.agents/`, `.claude/`, `.superpowers/`, `skills-lock.json`).

**Decisions not reopened:**
- PERF-03 (b), build-time prerendering.
- SEO-01, static heads as the only metadata source.
- SYS-01's documented literals.
- CMP-01's hero CTA.
- The Arc integration's ~54 KB accepted cost.

Two findings touch these, and each one says why it doesn't reopen them: PERF-13 adds a static preload, not prerendering, and PERF-10 delays when the Arc tooltip loads instead of removing it.

## Implementation status (2 December 2026)

All 36 findings are implemented on `portfolio-redesign`, except PERF-18, which was profiled and needs no change (see its row). Each change is its own commit with its ID, pushed as it landed. Each commit passed `npm test`, lint, typecheck and a production build. The full Playwright suite (Chromium and WebKit) and the new production-build smoke tests ran at the end of every batch. Nothing was deployed. An independent re-check, given only this report and the commit list, re-ran every test and byte measurement and found every finding done. It caught a focus test that could pass without exercising the deferral (fixed in `dad3f73`), a doc pointing at evidence this report didn't yet record (now in "Not verified" below), and the DEAD-06 commit-message error noted in its row. A second review of the whole branch found three more small misses, recorded in the DEAD-06, LEGACY-02 and LEGACY-10 rows.

The "before" numbers were re-measured at `92ed051`, after `191e329`, which removed the phone-only Featured work row. That's why home differs slightly from the audit's baseline. Method as in "How this was checked": `vite build` into a scratch folder, then `vite preview` with slow 4G, 4× CPU, 390 × 844 at DPR 3, median of 3.

Four places where the implementation departs from the finding's text, each recorded in its commit:
- **PERF-14:** the 2400w variant alone would have missed 4 of the 18 heavy originals, the ones 1616–2400 px wide. Their top variant is capped at their own width. A visual review found q80 blotchy on the dark wallpaper of 8 dark-theme files, so those use q90.
- **PERF-15:** a visual review found 2× logos soft on 3× phones, so Amazon and Codex are exported at 3×. PNG was kept so the public URLs don't change.
- **PERF-16:** subtracting the padding, as proposed, still overstated the width (310 vs 251 px). The image is limited by its frame's height, so `sizes` follows that formula instead.
- **PERF-18:** profiled at 1.8 ms of script per viewport-height change at 4× CPU, with no long task. Neither proposed fix reduces that, and rounding the height would move the tuned reveal trigger. No change.

### Totals

| Measure | Before | After |
| --- | --: | --: |
| Shared app chunk (`mountPage`) | 340.73 KB / 112.70 KB gz | 71.58 KB / 26.27 KB gz |
| React runtime chunk (`vendor-react`, long-cached) | 12.46 KB / 4.38 KB gz | 222.38 KB / 68.95 KB gz |
| Home entry (`main`) | 79.65 KB / 28.68 KB gz | 23.92 KB / 8.95 KB gz |
| Unit tests / browser tests | 16 / 236 | 41 / 278, plus 40 production-build smoke tests |

### Per-page initial JavaScript (static import closure, gzip)

What moved out loads after first paint: Motion features, `animate()`, analytics and, on home, the tooltip.

| Page | Before | After |
| --- | --: | --: |
| index | 148.5 KB | 107.2 KB |
| netswitch | 127.5 KB | 105.8 KB |
| docksense | 127.1 KB | 105.6 KB |
| logit | 125.1 KB | 103.4 KB |
| repowatch | 124.8 KB | 103.0 KB |
| theaterview | 122.2 KB | 100.6 KB |
| launch-console | 122.1 KB | 100.3 KB |
| tabula | 121.2 KB | 99.4 KB |
| 404 | 117.6 KB | 95.7 KB |

### Throttled metrics (median of 3, slow 4G, 4× CPU, 390 px)

| Page | FCP | LCP | CLS | TBT | Transfer |
| --- | --- | --- | --- | --- | --- |
| Home | 1384 → 1160 ms | 1384 → 1160 ms | 0.002 → 0.002 | 0 → 0 | 316 → 271 KB |
| NetSwitch | 1260 → 1288 ms | 1908 → 1288 ms | 0 → 0 | 0 → 0 | 262 → 265 KB |
| DockSense | 1280 → 1384 ms | 2176 → 1384 ms | 0 → 0 | 0 → 0 | 275 → 279 KB |
| LogIt | 1228 → 1260 ms | 1756 → 1260 ms | 0 → 0 | 0 → 0 | 235 → 238 KB |
| Tabula | 1176 → 1104 ms | 1472 → 1104 ms | 0 → 0 | 0 → 0 | 206 → 209 KB |

On project pages, LCP now equals FCP: the hero arrives with first paint. FCP rises slightly on three of them because the preloaded hero shares the connection with first paint (PERF-13).

### By finding

| ID | Commit | Outcome |
| --- | --- | --- |
| PERF-12 | `95f4e88` | `/assets/*` cached for a year as immutable; nothing else is. In a Vercel-like local server, a warm home → Tabula navigation makes 2 revalidations instead of 13, with FCP 532 → 384 ms (NetSwitch 700 → 552 ms). The re-check counted 13 rather than 9 because Batch 2 added chunks. Confirmed on a preview deployment (see Not verified) |
| PERF-09 | `62cc974` | Arc Button loads `animate()` on its first morph or on idle; recorded in the Arc README. `mountPage` 46.91 → 27.36 KB gz (after PERF-11); home initial JS 148.5 → 128.0 KB gz |
| PERF-08 | `ac839e1` | Closed folders ask for `sizes="96px"` and the open gallery for full size. Images at 1440 px DPR 2: NetSwitch 428 → 192 KB, LogIt 382 → 164 KB, DockSense 228 → 114 KB. At 390 px DPR 3: 102 → 73, 80 → 49, 185 → 113 KB |
| PERF-14 | `52697e3`, `ac62f97` | A top variant at min(width, 2400 px) replaces the original in srcset for every original wider than 1600 px (18 files, 2.54 → 1.01 MB). The NetSwitch desktop hero goes 148 → 51 KB (dark: 215 → 78 KB). Visually reviewed: 8 dark-theme files at q90, the rest at q80. The unit test covers images wider than 1600 px. The 1448 px pixel covers (92–123 KB, crisp pixel art) are still their own largest source. `ac62f97` corrected the browser test's page list |
| REF-01 | `64d4319` | `tests/site-structure.test.mjs` ties each project to its entry, Vite input, sitemap URL, page file and social card. A deliberately removed input fails it |
| PERF-10 | `ab28894`, `dad3f73` | `LazyTooltip` wraps the carousel arrows after load, on idle, and waits while an arrow has focus. `main` 28.68 → 8.95 KB gz. Together with PERF-09/11/17, home initial JS goes 148.5 → 107.2 KB gz and FCP 1384 → 1160 ms. `dad3f73` made the focus test prove the deferral |
| PERF-13 | `b1b4878` | All 7 project heads preload their hero (per theme where the image differs; DockSense preloads its poster). LCP: NetSwitch 1900 → 1308, LogIt 1764 → 1272, Tabula 1384 → 1120, DockSense 2200 → 1384 ms; FCP +48 to +208 ms. A spec checks that one preload applies and matches the hero, which downloads once, on dev and production builds |
| LEGACY-07 | `7f668c1` | The strip step cleans the configured `outDir`, and a missing folder is a no-op. A build with no `dist/` works; the old code crashed with ENOENT |
| PERF-11 | `e38dbaa` | `vendor-react` holds the whole React runtime: 222.38 KB / 68.95 KB gz, with a hash that survives app-only changes. `mountPage` 112.70 → 46.91 KB gz at that commit |
| DEAD-01 | `93e8560` | `anthropic.svg` and `openai.svg` removed (never on `main`) |
| DEAD-02 | `3bedb3f` | `social-card-dark.jpg` removed (never on `main`) |
| DEAD-03 | `8de1396` | Root `vite-env.d.ts` removed |
| LEGACY-01 | `255b11b` | `public/_headers` removed; a test keeps headers only in `vercel.json` |
| LEGACY-03 | `98f92d6` | `X-XSS-Protection` and `interest-cohort` dropped; `img-src 'self'; font-src 'self'`; `frame-ancestors 'self'` added. Served with these headers, every page in both themes and both engines raised no violations |
| REF-02 | `62c8441`, `964f2d4` | `tests/routes.ts` derives the page list from `PROJECTS` for the 10 specs and both counts. `964f2d4` also derived three carousel-count strings the audit missed |
| REF-03 | `1eb685c` | The head test checks repeated values, the 5 derived values against `PROJECTS`, and the shared tags against `index.html`; home's `og:url`/`twitter:url` gained the trailing slash |
| REF-04 | `bbeabdd` | `ProjectVideo` (with a `spaced` prop) replaces both copies; the placeholder and the two page CSS modules are gone |
| PERF-15 | `9d6aa1c` | Amazon and Codex at 3× display width (2× was visibly soft on 3× phones), Claude Code at 2×, still PNG under the same public URLs. Theme-only Amazon logos are lazy, so the hidden one isn't fetched. On a phone in light mode the strip fetches 82.4 → 57.5 KB. That's less than the audit's WebP estimate, because the files stayed PNG at 3× |
| PERF-16 | `86a835d` | The featured image's phone `sizes` follows its height-bound width (251 px at 390 px), so a 3× phone loads the 800w variant (8.0 KB instead of 21.4 KB). The audit's padding-only fix would still have picked the original. A spec checks 360–700 px |
| PERF-17 | `3587965` | Analytics and Speed Insights load after `load` in a 1.03 KB gz chunk; `mountPage` −1.09 KB gz. Beacon scripts confirmed in a local preview; both scripts confirmed loading on a Vercel preview |
| DEAD-04 | `ae03c25` | Unreachable alternating-row rules removed; the `compact` prop now follows from the index |
| DEAD-05 | `48283e7` | `--space-28` removed |
| DEAD-06 | `f83d47b`, `264fe37` | Four dead functions and `.guard-label-sub` removed; demo regenerated. **Correction:** the commit says `main.min.js` is unchanged, but it changed by 2 bytes (Terser now inlines a helper that lost callers); behaviour is the same. `264fe37` removed a commented-out call to one of them that the first commit missed |
| DEAD-07 | `e2d6d9a` | Archived to `docs/archive/card-usage.md` with a note |
| LEGACY-02 | `805fd22`, `ef64f20` | `framework`/`buildCommand`/`outputDirectory` replace `builds`; local `npm run build` gives the same 187-file `dist/`. Builds on Vercel with the same chunk hashes; confirmed on a preview deployment. `ef64f20` added the `/interactive/launch-console/` check the finding asked for |
| LEGACY-04 | `b15d10a` | `tsconfig.json` references `tsconfig.app.json` (`src/`, no Node types) and `tsconfig.node.json` (configs, tests); `npm run typecheck` is `tsc -b`, 1.7 s cold, and `process` in `src/` no longer type-checks |
| LEGACY-05 | `c274979` | Per-folder globals; `demos/` linted; the intentional empty `catch` explains itself |
| LEGACY-06 | `a5c4016` | `tests/demo-sync.test.mjs` re-minifies the demo in memory and compares it with the committed output |
| LEGACY-08 | `8f404c7` | `npm run test:prod` builds, previews and runs the 404, Launch Console, lazy Motion, metadata and (from `b1b4878`) hero-preload specs in both engines; stale `/test-results/` ignore removed |
| LEGACY-09 | `bfe460c` | Explicit `/landingpage/` redirect before the wildcard, with an order test. Confirmed on a preview deployment |
| LEGACY-10 | `dece250` | `/README.md` (commands, layout, adding a project, deploy workflow, post-deploy checks) and `docs/security-headers.md`. `READMEs/` now holds only your gitignored `PUSH.md`. Both files were moved and rewritten in one commit, so git records a delete and an add, not a rename: `git log --follow` stops at `dece250`, and the earlier history is under `git log -- READMEs/README.md READMEs/SECURITY.md` |
| LEGACY-11 | `7f30599` | `docs/archive/2026-10-redesign-plan.md` with a superseded-parts note; `ux-audit.md` links updated |
| LEGACY-12 | `e1668be` | Notes that only the DockSense and NetSwitch prompts are recorded |
| LEGACY-13 | `f52a553` | The standalone demo's canonical is `/launch-console.html`, asserted in its spec |
| PERF-18 | — | **No change, by measurement:** 1.8 ms of script per viewport-height change at 4× CPU, no long task. rAF coalescing doesn't reduce it, and rounding the height would shift the tuned reveal trigger |
| LEGACY-14 | — (local) | Deleted locally, no commit: 7 `.DS_Store` files, `public/assets/` (held the 8th) and the empty `src/components/arc/drawer/` |

### Not verified

- **Production behaviour of the new `vercel.json`, checked on a preview (3 December 2026):** a manual preview of `29e9f2d` (`portfolio-iamzue5jh-hairil-johans-projects.vercel.app`) passed every README "After a deployment" check. LEGACY-02: Vercel built it with `framework`/`buildCommand`/`outputDirectory`, with the same chunk hashes as a local build. LEGACY-03: the CSP, Permissions-Policy, X-Frame-Options, HSTS, nosniff and Referrer-Policy headers match `vercel.json`, and `X-XSS-Protection` is gone. PERF-12: `/assets/*.js` is `public, max-age=31536000, immutable`, while HTML and `/theme-init.js` stay `max-age=0, must-revalidate`. LEGACY-09: `/landingpage` and `/landingpage/` return 308 to `/interactive/launch-console/`, and `/container-update-helper.html` returns 308 to `/tabula.html`. `/nope` returns 404 with the site's page, and `/_headers` returns 404. PERF-17: in Chromium and WebKit, in both themes, every page loaded `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js`, with no page errors and no CSP violations from the site. The only refusal was WebKit blocking Vercel's preview-only toolbar (`vercel.live`); allowing it would need a CSP change. Production itself changes only when `main` is merged.
- **`style-src 'unsafe-inline'`:** a report-only CSP without it raised no violations on any page, in both themes, in Chromium and WebKit, including the galleries, tooltip, menu and demo. It is kept until the same check passes on a deployed preview; removing it is then a one-line change in `vercel.json` and `docs/security-headers.md`.
- **Still not verified:** real devices, real screen readers, field Core Web Vitals and brotli timings on Vercel.
- **Known flake:** `project-carousel.spec.ts:66` (Chromium, full motion) failed once under full-suite CPU load in the Batch 5 gate. It passed 6/6 in isolation, as in the audit's baseline.

---

## How this was checked

| Check | Result |
| --- | --- |
| `git status` at start | Clean, HEAD `578ffe0` |
| `npm test` | 16/16 pass |
| `npm run lint`, `npm run typecheck` | Pass, no output |
| `npm run build:demo` then `git diff --stat public/interactive` | No diff: the committed demo output matches `demos/` |
| `npm run test:browser` (Chromium + WebKit) | 239/240 pass in 1.6 min. The one failure was `project-carousel.spec.ts:49` (Chromium, full motion): `scrollLeft` settled at 2, not below 2, after pressing Home. That run shared the CPU with four audit agents. Re-run alone 6 times, it passed 6/6, so it is a timing flake under load, not a regression |
| Production build into a scratch folder (`vite build --outDir …`) | Pass. Chunk table below |
| Bundle attribution | Sourcemap byte attribution per module, plus a Rollup module dump |
| Throttled runs | `vite preview`, Playwright Chromium, slow 4G (150 ms, 1.6 Mbps down / 750 Kbps up), 4× CPU, 390 × 844 at DPR 3, cache off, median of 3 |
| Proposed perf fixes | Each one was prototyped in a scratch copy of the repo, then built and measured. Every "after" number below comes from such a build, not an estimate |
| Live site | Read-only `curl -I` and one headless page load against `https://hairiljohan.me`. Production is still built from `main` |
| Independent re-check | A separate agent re-ran the evidence for every finding without seeing the investigators' reasoning: 37 confirmed, 2 partly confirmed and corrected (PERF-12, PERF-18), 0 rejected. Where its numbers differ, the report uses them |

**Correction to `docs/ux-audit.md` line 19:** `vite preview` *does* gzip. A GET for the shared chunk returned `Content-Encoding: gzip`, 112,702 bytes on the wire for a 340,727-byte file; a HEAD request doesn't show this. Transfer sizes from the earlier audit were therefore not pessimistic.

**A side effect of this audit:** the Phase 0 build ran the `strip-ds-store` plugin against the repo's own ignored `dist/` instead of the scratch output (see LEGACY-07). It only removes `.DS_Store` files, and `dist/` is not tracked.

### Baseline bundle (gzip from Vite's build report)

| Chunk | Raw | Gzip | Loaded by |
| --- | --: | --: | --- |
| `mountPage-*.js` | 340.73 KB | 112.70 KB | Every page (shared) |
| `main-*.js` | 80.60 KB | 28.90 KB | Home |
| `motion-features-*.js` | 67.25 KB | 22.09 KB | Every page, after first paint |
| `vendor-react-*.js` | 12.46 KB | 4.38 KB | Every page |
| `netSwitch` / `dockSense` / `logit` / `theaterView` / `repoWatch` / `launchConsole` / `tabula` / `notFound` | 0.9–11.0 KB | 0.5–4.0 KB | Their own page |
| `ProjectImage` / `ScreenshotFolder` / `ProjectShell` | 7.57 / 6.40 / 2.28 KB | 2.44 / 2.65 / 0.99 KB | Home + project pages / folder pages / project pages |
| `mountPage-*.css` / `main-*.css` | 17.99 / 15.36 KB | 4.69 / 3.94 KB | Every page / home |
| Inter 400/500/600 woff2 | 23.7 / 24.3 / 24.5 KB | — | On demand; 400 is preloaded. The `.woff` fallbacks were never requested |

### Baseline per-page payload

Each figure is the static JS import closure plus that page's CSS. Every page also preloads Inter 400 and fetches `motion-features` (22.09 KB gz) after first paint.

| Page | Initial JS raw | Initial JS gz | CSS gz |
| --- | --: | --: | --: |
| index | 441.7 KB | 148.7 KB | 8.6 KB |
| netswitch | 380.9 | 127.5 | 8.0 |
| docksense | 379.4 | 127.1 | 7.8 |
| logit | 373.8 | 125.1 | 6.9 |
| repowatch | 372.9 | 124.8 | 6.9 |
| theaterview | 366.8 | 122.2 | 5.9 |
| launch-console | 366.3 | 122.1 | 5.6 |
| tabula | 364.4 | 121.2 | 5.6 |
| 404 | 354.1 | 117.6 | 5.0 |

### Baseline throttled metrics (median of 3)

| Page | FCP | LCP (element) | CLS | TBT | Transfer |
| --- | --: | --- | --: | --: | --: |
| Home | 1384 ms | 1384 ms (headline text) | 0.001 | 0 ms | 373 KB |
| NetSwitch | 1264 ms | 1908 ms (hero `dns-profiles-1600w.webp`) | 0 | 0 ms | 262 KB |
| Tabula | 1176 ms | 1460 ms (hero `start-page-1600w.webp`) | 0 | 0 ms | 206 KB |

The re-check measured the same pages within 2% (home FCP 1412 ms, NetSwitch LCP 1932 ms, Tabula LCP 1476 ms).

---

## 1. Executive summary

- **The codebase is clean.** Every `src/` file and npm dependency is used. All 26 CSS Modules match their TSX exactly. No module is duplicated across chunks, and no listener or observer leaks. TBT is 0 and CLS is 0–0.001 on every page measured.
- **The biggest JS saving is in one vendored line.** The Arc Button's static `animate()` import pulls ~55 KB of Motion into the shared chunk, which bypasses `LazyMotion`. Lazy-loading it cuts 19.9 KB gz from every page (PERF-09).
- **Home also carries the tooltip.** The carousel's Radix tooltip adds another 19.9 KB gz to home (PERF-10). With PERF-11, home's critical-path JS falls from 148.4 to 108.0 KB gz and FCP from 1412 to 1180 ms.
- **Hashed assets are never cached.** Production serves `/assets/*` with `max-age=0, must-revalidate`, so each warm page view revalidates 9 files. An immutable rule cuts that to 2 and warm FCP from 568 to 420 ms (PERF-12).
- **Some images are much heavier than their slot.**
  - Collapsed gallery thumbnails, 90 px wide, download full originals: 419 → 188 KB of images on NetSwitch desktop (PERF-08).
  - Desktop heroes pick originals that are ~5× heavier than their variants. Re-encoding cuts 2.54 MB to 0.80 MB (PERF-14).
  - Preloading the hero brings project-page LCP from 1932 to 1432 ms (PERF-13).
- **The dead-code and legacy findings are small:**
  - 3 never-deployed assets.
  - A Netlify `_headers` file that is served publicly.
  - A stale env typing file and template `tsconfig` options.
  - Deprecated security headers.
  - Out-of-date docs: `PLAN.md` contradicts itself, `CARD_USAGE.md` documents a deleted component, and there's no root README.
  - A build plugin that cleans the wrong folder.

**The three changes that would matter most:**
1. PERF-12 + PERF-09 + PERF-11: one `vercel.json` rule, one vendored import and one config array, all S effort. Together they shrink the shared chunk and make returning visits cheap.
2. PERF-08 + PERF-14: S effort each. They take hundreds of KB off the project pages.
3. REF-01: a single test that stops a forgotten `vite.config.ts` input from becoming a production 404.

## 2. Refactor verdict: targeted refactors only

The project pages are bespoke writing on an already-shared `ProjectShell`. Exact duplication across the page components, `src/pages` and the shell is 24 of 593–602 meaningful lines (4.0%, confirmed by two independent counts). Real change costs sit elsewhere:
- Adding a project means about 19 manual touches, 11 of which are test-list edits (REF-02).
- A missing build input fails only in production (REF-01).
- Five of the six values in each project head copy `projects.ts`, and nothing checks them (REF-03).
- There is one copy-pasted video figure (REF-04).

**Weighed and rejected:**
- **Generating the 9 HTML heads from a template.** Only 7 of 120 commits edited 3 or more heads, and 6 of those were on one audit day. REF-03's test gives the drift protection in about 20 lines and keeps the heads hand-written and static, as SEO-01 requires. Revisit if shared-head edits keep recurring.
- **Data-driving the pages from `projects.ts`.** The pages are mostly unique prose.
- **Moving `*Page.tsx` into a subfolder.** That's about 38 import edits, and no future change depends on it.
- **Splitting `project-folder.tsx` (406 lines), `bottom-sheet.tsx` or `icon-morph.tsx`.** They are vendored, each has one consumer, and splitting them would make upstream updates harder.

**After REF-01 + REF-02,** adding a project takes about 8 touches, and a forgotten build input, sitemap line or social card fails `npm test`.

## 3. Findings

Severity: **High** = clearly hurts users or a Core Web Vital · **Medium** · **Low**. Effort: S (< 1 h) / M (half-day) / L (1+ days). Type: **Defect** (measurable or broken) or **Opinion**. Confidence: High (verified by build, test or exhaustive grep) / Medium / Low. Every finding was re-checked independently.

### Summary table (ordered by value: impact ÷ effort)

| ID | Area | Sev. | Effort | Type | Conf. | Issue | Measured effect |
| --- | --- | --- | :-: | --- | --- | --- | --- |
| PERF-12 | Caching | Medium | S | Defect | High | Hashed `/assets/*` served with `max-age=0` | Warm navigation: 9 → 2 revalidations, FCP 568 → 420 ms |
| PERF-09 | JS (vendored) | Medium | S | Defect | High | Arc Button's `animate()` puts ~55 KB of Motion in the shared chunk | Shared chunk 112.70 → 92.84 KB gz on every page |
| PERF-08 | Images | Medium | S–M | Defect | High | 90 px gallery thumbnails download originals | NetSwitch desktop images 418.8 → 188.4 KB |
| PERF-14 | Images | Medium | S | Defect | Medium | Originals are the largest srcset candidate and ~5× heavier than variants | 18 originals 2.54 → 0.80 MB; desktop hero 148 → ~45 KB |
| REF-01 | Process | Medium | S | Opinion | High | A page missing from `vite.config.ts` input 404s only in production | — |
| PERF-10 | JS | Medium | M | Defect | High | Radix Tooltip + floating-ui on home's critical path | `main` 28.90 → 9.00 KB gz; home FCP 1412 → 1180 ms (with 09 and 11) |
| PERF-13 | LCP | Medium | M | Defect | Medium | Project hero image is found only after JS runs | LCP 1932 → 1432 ms (NetSwitch), 1476 → 1228 ms (Tabula); FCP +32 to +152 ms |
| LEGACY-07 | Build | Low | S | Defect | High | `.DS_Store` plugin strips `dist/`, not `outDir`; crashes if `dist/` is missing | — |
| PERF-11 | Caching | Low | S | Defect | High | `vendor-react` misses `react-dom/client` | 46.9 KB gz re-download after a deploy instead of 112.7 |
| DEAD-01 | Assets | Low | S | Opinion | High | `anthropic.svg`, `openai.svg` unreferenced, never deployed | −3.8 KB repo |
| DEAD-02 | Assets | Low | S | Opinion | High | `social-card-dark.jpg` unreferenced, never deployed | −69 KB repo |
| DEAD-03 | Types | Low | S | Opinion | High | Root `vite-env.d.ts` declares an env var nothing reads | — |
| LEGACY-01 | Config | Low | S | Opinion | High | Netlify `public/_headers` ignored by Vercel, served at `/_headers` | — |
| LEGACY-03 | Headers | Low | S | Defect | High | Deprecated `X-XSS-Protection`, unrecognised `interest-cohort`, over-broad CSP | Console warning on every page |
| REF-02 | Tests | Low | S | Opinion | High | Route list hand-copied into 10 test files plus 2 counts | 11 fewer edits per project |
| REF-03 | Tests | Low | S | Opinion | High | Head drift test covers 4 of 15 varying tags | — |
| REF-04 | Code | Low | S | Opinion | High | Demo video figure copy-pasted, with an unreachable placeholder | — |
| PERF-15 | Images | Low | S | Defect | High | Oversized brand PNGs; hidden Amazon variant always downloads | ~−37 KB on home |
| PERF-16 | Images | Low | S | Defect | High | Featured image `sizes` too large at DPR 3 | −13 KB on home mobile |
| PERF-17 | JS | Low | S | Defect | High | Analytics + Speed Insights in the shared chunk | −1.06 KB gz |
| DEAD-04 | CSS | Low | S | Opinion | High | Unreachable alternating-row rules in `ProjectPreview` | — |
| DEAD-05 | Tokens | Low | S | Opinion | High | `--space-28` never used | — |
| DEAD-06 | Demo | Low | S | Opinion | High | Four never-called functions and one unused class in the demo source | No shipped JS change |
| DEAD-07 | Docs | Low | S | Defect | High | `CARD_USAGE.md` documents a deleted component | — |
| LEGACY-02 | Config | Low | S | Opinion | Medium | `vercel.json` uses the deprecated `builds` form | — |
| LEGACY-04 | Config | Low | S–M | Opinion | High | `tsconfig.json` template leftovers; no `include`; Node types in browser code | Typecheck 615 files / 2.07 s → 460 / 1.34 s |
| LEGACY-05 | Lint | Low | S | Opinion | High | Node globals everywhere; demo JS not linted | 6 hidden lint errors |
| LEGACY-06 | Build | Low | S | Opinion | High | No guard that committed demo output matches `demos/` | — |
| LEGACY-08 | Tests | Low | M | Opinion | High | No browser test runs against the production build; no CI | — |
| LEGACY-09 | Redirects | Low | S | Defect | Medium | `/landingpage/` (trailing slash) 404s | — |
| LEGACY-10 | Docs | Low | S | Opinion | High | No root README; `READMEs/README.md` and `SECURITY.md` stale | — |
| LEGACY-11 | Docs | Low | S | Opinion | High | Root `PLAN.md` is a self-contradicting historical log | — |
| LEGACY-12 | Docs | Low | S | Opinion | High | Cover-artwork doc covers 2 of 6 covers | — |
| LEGACY-13 | SEO | Low | S | Opinion | Low | Standalone demo page is indexable | — |
| PERF-18 | Runtime (vendored) | Low | S | Opinion | Medium | InViewTitle rebuilds its observer when viewport height changes | Not timed |
| LEGACY-14 | Hygiene | Low | S | Opinion | High | Untracked junk in the working tree (report only) | — |

There are no High-severity findings.

### Medium

**PERF-12 · Hashed assets are never cached** · All pages · Medium · S · Defect · High
- *Files:* `vercel.json:16-50` (no `Cache-Control` rule).
- *Evidence:* `curl -I https://hairiljohan.me/assets/main-Dhse0RHm.js` returns `cache-control: public, max-age=0, must-revalidate` plus an ETag, and `vendor-react-*` is the same. In a Vercel-like static server (gzip + ETag, slow 4G, 4× CPU), the warm home → Tabula navigation made 9 revalidations (304s) and had an FCP of 568 ms. With an immutable `/assets/` rule it made 2, with an FCP of 420 ms. Home → NetSwitch went from 704 to 580 ms.
  - *Correction from the re-check:* 7 revalidations are removed per navigation, not "9–12". HTML and unhashed files still revalidate, which is correct.
- *Change:* add to `vercel.json` `headers`: `{"source": "/assets/(.*)", "headers": [{"key": "Cache-Control", "value": "public, max-age=31536000, immutable"}]}`. Don't widen it to `/theme-init.js`, the HTML or other unhashed `public/` files.
- *Risk:* a non-hashed file placed in `public/assets/` would be cached for a year. Today that folder is untracked and holds only `.DS_Store` (LEGACY-14). Delete it first.
- *Test:* a new `tests/vercel-config.test.mjs` asserts the rule exists and is scoped to `/assets/`. After deploying, check with `curl -I` on one `/assets/*.js`.

**PERF-09 · One vendored `animate()` import pulls ~55 KB of Motion into every page** · All · Medium · S · Defect · High · *Vendored (Arc)*
- *Files:* `src/components/arc/button/button.tsx:5` (import) and `:67` (call, used for label width morphs).
- *Evidence:* sourcemap attribution shows 72.2 KB of `motion-dom` and 26.3 KB of `framer-motion` in `mountPage` even with `LazyMotion`, including `TransformAnimation`, `animation/timeline` and `sequence/create`. A scratch build with `animate` behind a dynamic `import()`:
  - shared chunk: **340.73 KB / 112.70 KB gz → 285.65 KB / 92.84 KB gz**;
  - a 14.45 KB gz `single-value` chunk joins the after-paint Motion load;
  - the re-check found a new 0.37 KB `resolve-elements` chunk among the initial preloads. That's one tiny extra request, and the net saving holds.
- *Change:* add `src/components/arc/button/animate-lazy.ts` (`export { animate } from "motion/react"`). At `button.tsx:67`, call `import("./animate-lazy").then(({ animate }) => …)`, optionally warmed on idle. Record it in `src/components/arc/README.md` as a local modification, next to the existing `m.` rename note.
- *Risk:* the first label morph (menu open, logo pause/play) starts one small fetch late.
- *Test:* the existing `mobile-menu`, `brand-strip` and `component-polish` specs cover the behaviour. Add a bundle budget to `tests/` that builds into a temp folder and asserts the shared chunk is under 95 KB gz.

**PERF-08 · Collapsed gallery thumbnails download full-size images** · NetSwitch, DockSense, LogIt, RepoWatch · Medium · S–M · Defect · High
- *Files:* `src/components/projects/ScreenshotFolder.tsx:31` (`sizes="(max-width: 700px) 100vw, 60rem"`); `src/components/beui/project-folder.tsx:276-283,344-378` renders the same image element collapsed (90 px fan) and expanded.
- *Evidence:*
  - At 1440 px DPR 2, NetSwitch's thumbnails fetch the originals `networks.webp` (122,672 B) and `tailscale.webp` (130,982 B). The page's images total **418.8 KB**.
  - A copy with a thumbnail `sizes` loads the `-800w` files instead: **188.4 KB**.
  - On mobile DPR 3, the same issue costs about 29 KB on NetSwitch and 71 KB on DockSense, whose `usb-signature.webp` has no variant.
- *Change:* in `ScreenshotFolder.tsx` only, control `expanded`/`onExpandedChange`; `ProjectFolder` already exposes both, at `project-folder.tsx:107-130`. Pass `sizes="96px"` while collapsed and the current value when expanded. No vendored edit is needed.
- *Risk:* on opening, an image shows the 800w version briefly before the large one arrives.
- *Test:* extend `tests/browser/responsive-images.spec.ts`. At 1440 px DPR 2, collapsed thumbnails on NetSwitch and LogIt have a `currentSrc` matching `-800w.webp`. After opening the gallery, the first image does not.

**PERF-14 · Originals are the largest srcset candidate and are encoded far heavier** · Project pages, desktop · Medium · S · Defect · Medium (needs a visual check)
- *Files:* `src/components/projects/ProjectImage.tsx:10-17` (the original is the top candidate); `scripts/generate-responsive-images.mjs:12-13,33-40` (widths 800/1600).
- *Evidence:* at 1440 px DPR 2, the NetSwitch hero renders 1056 px wide and loads `dns-profiles.webp` (147,968 B), while its 1600w variant is 29,786 B. Re-encoding the 18 originals that have a 1600w variant with `cwebp -q 80`, capped at 2400 px, takes them from **2,543,820 B to 801,136 B** (for example, `dns-profiles-dark` goes from 215 KB to 53 KB).
- *Change:* set `WIDTHS = [800, 1600, 2400]` in the script and re-run it. In `srcSetFor`, leave the original out when a 2400w variant exists. Keep the original as `src` and as the input to `scripts/generate-social-cards.mjs`.
- *Risk:* slight softness above 2400 device pixels. Check visually before committing. `public/projects/*` originals stay at their URLs.
- *Test:* add to `tests/assets.test.mjs`: each image's largest srcset candidate is under 100 KB.

**REF-01 · Nothing ties a project to its entry, build input, sitemap line, page file and social card** · Site · Medium · S · Opinion · High
- *Files:* `vite.config.ts:28-38`, `public/sitemap.xml`, `src/data/projects.ts`, `src/pages/*.tsx`, `public/social/*.jpg`.
- *Evidence:* a scratch Vite project with `input: {a}` and a second `b.html` at the root: the dev server serves `b.html` with 200, but `vite build` doesn't emit it. Playwright runs on the dev server (`playwright.config.ts`), so a forgotten input passes every test and 404s in production. The last three add-project commits (bdf7a18, 87dbeb6, 40a6a0a) each hand-edited `vite.config.ts` and `sitemap.xml`.
  - *Nuance from the re-check:* `meta.test.mjs:39-44` and `assets.test.mjs` already tie each HTML file to `social/<id>.jpg`, but from a hand-copied list.
- *Change:* add `tests/site-structure.test.mjs`. It imports `PROJECTS`, as `scripts/generate-social-cards.mjs:7` already does under Node's type stripping, and asserts that for every project id:
  - `<id>.html` exists;
  - `vite.config.ts` references it;
  - `sitemap.xml` has `https://hairiljohan.me/<id>.html`;
  - `src/pages/<id>.tsx` and `public/social/<id>.jpg` exist.

  It also asserts that every root `*.html` file is a Vite input. Optionally, derive `input` from `PROJECTS` in `vite.config.ts`.
- *Makes cheaper:* adding a project. A forgotten build input, sitemap line or social card becomes a failing `npm test`.
- *Risk:* none at runtime. *Test:* this is the test.

**PERF-10 · Radix Tooltip and floating-ui are on the home page's critical path** · Home · Medium · M · Defect · High (bytes) / Medium (behaviour)
- *Files:* `src/components/projects/ProjectCarousel.tsx:1,106-115`.
- *Evidence:* `@radix-ui` + `@floating-ui` make up 53 KB minified of `main-*.js`. With the Tooltip loaded on idle, `main` goes from **80.60 KB / 28.90 KB gz to 24.36 KB / 9.00 KB gz**. A 20.34 KB gz `tooltip` chunk loads later. Together with PERF-09 and PERF-11:
  - home's critical-path JS goes from **148.4 to 108.0 KB gz**;
  - throttled home FCP goes from **1412 to 1180 ms** (runs 1412/1412/1400 → 1180/1188/1176).
- *Why this doesn't reopen the accepted Arc cost:* the Arc tooltip stays, and only *when* it loads changes. Phones never hover, so it isn't needed for first paint.
- *Change:* add a small wrapper that renders the plain `Button` and swaps in the real Tooltip after `requestIdleCallback`/`load`. Don't swap on hover or focus, because remounting there would drop focus.
- *Risk:* a hover in roughly the first second after load shows no tooltip.
- *Test:* `tests/browser/component-polish.spec.ts:79-92` (hover and keyboard tooltip) and `:137-148` (touch) already cover it. Add a budget: `main` under 12 KB gz.

**PERF-13 · The project-page LCP image is discovered only after JavaScript runs** · 7 project pages · Medium · M · Defect · Medium
- *Files:* project HTML heads (for example `netswitch.html`, `tabula.html`); `src/components/projects/ProjectShell.tsx:63-66`.
- *Evidence:* the baseline has no image preload, and the LCP element is the hero `<img>`. A built-HTML experiment added `<link rel="preload" as="image" fetchpriority="high" imagesrcset imagesizes media="(prefers-color-scheme: …)">` for both themes:

  | Page | LCP before | LCP after | FCP before | FCP after |
  | --- | --: | --: | --: | --: |
  | NetSwitch | 1932 ms | 1432 ms | 1280 ms | 1432 ms |
  | Tabula | 1476 ms | 1228 ms | 1196 ms | 1228 ms |

  The preload competes with first paint, so FCP rises 32–152 ms, but LCP improves 248–500 ms. This is a static `<head>` addition, not prerendering, so PERF-03 (b) stays deferred.
- *Change:* add the two preloads to the 7 project heads, and add a test that keeps them identical to the hero `<img>` attributes. **Do PERF-14 first.** Otherwise, on desktop DPR 2 the preload fetches the heavy original at high priority.
- *Risk:*
  - A visitor whose saved theme differs from their OS theme downloads the other variant as well.
  - If `imagesrcset`/`imagesizes` drift from the `<img>`, the image downloads twice.
- *Test:* a new Playwright check, per project page: the preload's `imagesrcset` and `imagesizes` equal the hero `<img>` attributes, and the hero URL is requested once.

### Low

**LEGACY-07 · The `.DS_Store` plugin cleans the wrong folder** · Defect · S · High
- *Files:* `vite.config.ts:20-24` calls `stripDsStore(path.resolve(__dirname, "dist"))`; `scripts/strip-ds-store.mjs:9`.
- *Evidence:*
  - `vite build --outDir out` on a copy with no `dist/` exits 1 with `ENOENT … scandir …/dist` and leaves 3 `.DS_Store` files in `out/`.
  - With a `dist/` present, the plugin silently cleans `dist/` instead of the build output. That happened during this audit.
- *Change:* capture the output folder in `configResolved(c) { outDir = path.resolve(c.root, c.build.outDir) }` and strip `outDir`. Make `stripDsStore` return `[]` for a missing folder.
- *Test:* extend `tests/assets.test.mjs` so `stripDsStore` on a missing folder doesn't throw.

**PERF-11 · The `vendor-react` split misses the React DOM renderer** · Defect · S · High
- *Files:* `vite.config.ts:41-45`.
- *Evidence:* `vendor-react` holds only `react` and the `react-dom` shim (12.46 KB). `react-dom/client` (≈206 KB minified) and `scheduler` sit in `mountPage`.
  - Adding `"react-dom/client", "scheduler"` to the array makes `vendor-react` 222.38 KB / 68.95 KB gz, with the same hash across two builds with different app code, and makes `mountPage` 129.75 KB / 46.91 KB gz.
  - Initial bytes are unchanged. After any app-only deploy, a returning visitor re-downloads 46.9 KB gz instead of 112.7.
  - With PERF-09 and PERF-10 as well, the app's own shared chunk is 27.31 KB gz.
- *Test:* the bundle budget from PERF-09 also asserts `vendor-react` is over 150 KB raw.

**DEAD-01 · Two orphaned brand logos** · Opinion · S · High
- *Files:* `public/brands/anthropic.svg` (1,563 B), `public/brands/openai.svg` (2,283 B).
- *Evidence:* there are no references in any form; the only match is a comment in `BrandCarousel.tsx`. Their list entries were removed in eb5ea8c, and `git cat-file -e main:<path>` fails for both, so they were never deployed.
- *Change:* `git rm` both. *Test:* `tests/browser/brand-strip.spec.ts`.

**DEAD-02 · Unused dark social card** · Opinion · S · High
- *Files:* `public/social-card-dark.jpg` (69,069 B).
- *Evidence:* every head and the social-card script use `social-card-light.jpg`. The dark card was added in 02adb7b, has never been referenced, and isn't on `main`, so it was never served or shared.
- *Change:* `git rm`. *Test:* `tests/assets.test.mjs` still covers the referenced cards.

**DEAD-03 · Root `vite-env.d.ts` is stale** · Opinion · S · High
- *Files:* `vite-env.d.ts:1-9` declares `VITE_CONTACT_ENDPOINT`.
- *Evidence:* nothing uses `import.meta.env` or `VITE_` anywhere. The declaration dates from the Initial Commit (6ebb001), and nothing has read it since. `src/vite-env.d.ts` already references `vite/client`. Typecheck passes in a copy without the root file. tsc only sees the root file because `tsconfig.json` has no `include` (LEGACY-04).
- *Change:* `git rm vite-env.d.ts`. *Test:* `npm run typecheck`.

**LEGACY-01 · A Netlify-format `_headers` file is served publicly** · Opinion · S · High
- *Files:* `public/_headers`; `READMEs/SECURITY.md:56-58`.
- *Evidence:*
  - It was added in the Initial Commit with a `netlify.toml`, which was deleted in 732dde3.
  - Vercel ignores it. Its contents duplicate `vercel.json`'s headers, so two copies have to be kept in step.
  - It is copied into the build, and production `/_headers` returns 200 (`application/octet-stream`, 535 B). The only reference to it is SECURITY.md, which also wrongly says GitHub Pages reads it.
- *Change:* `git rm public/_headers`. Update SECURITY.md (see LEGACY-10).
- *Risk:* `/_headers` starts returning 404, which is the intent.
- *Test:* a `tests/vercel-config.test.mjs` assertion that `public/_headers` is absent.

**LEGACY-03 · Deprecated or over-broad security headers** · Defect (warning) / Opinion (CSP) · S · High
- *Files:* `vercel.json` header entries (X-XSS-Protection, Permissions-Policy, CSP), mirrored in `READMEs/SECURITY.md`.
- *Evidence:*
  - A headless Chromium load of production logs `Unrecognized feature: 'interest-cohort'` on every page.
  - MDN marks `X-XSS-Protection` deprecated, and the OWASP headers cheat sheet says not to set it.
  - CSP: no `https:` or `data:` image or font is loaded anywhere (source, built CSS/JS/HTML, demo). Every `https://` URL is a link or an `og:`/`twitter:` meta value.
- *Change:*
  - Drop `X-XSS-Protection`.
  - Set Permissions-Policy to `camera=(), microphone=(), geolocation=()`.
  - Set `img-src 'self'; font-src 'self'`.
  - Optionally add `frame-ancestors 'self'`.
- *Risk:* a future external or `data:` image would be blocked until the CSP is widened.
- *Test:* the `vercel-config` unit test (no `https:` wildcard), plus a console and axe smoke check on a preview deployment.

**REF-02 · The route list is hand-copied into 10 test files** · Opinion · S · High
- *Files:*
  - `tests/meta.test.mjs:8` and `tests/assets.test.mjs:6`;
  - `tests/browser/` `accessibility`, `portfolio` (plus `toHaveCount(7)` at `:19`), `layout-stability`, `line-length`, `link-consistency`, `target-size`, `text-size`, and `responsive-images:24`;
  - `project-carousel.spec.ts:10` (`toHaveCount(6)`).
- *Change:* add `tests/routes.mjs` deriving `projectRoutes`/`allRoutes` from `PROJECTS`, and replace the lists and counts. Leave the deliberate subsets (`meta.spec.ts:4`, `responsive-images.spec.ts:15`) alone.
- *Makes cheaper:* adding, removing or renaming a project needs 0 test-list edits instead of 11.
- *Test:* the same pass counts before and after.

**REF-03 · The head drift test misses most page-specific tags** · Opinion · S · High
- *Files:* `tests/meta.test.mjs:13-26`; the HTML heads.
- *Evidence:*
  - 15 of each head's 41 tags vary per page. They hold 6 independent values, and on project pages 5 of them derive from `projects.ts`: title, canonical URL, `og:image`, image alt and script `src`. Only the description is bespoke.
  - The test doesn't compare `twitter:description`, `twitter:image` or `twitter:image:alt` against their `og:` versions, canonical against `og:url`/`twitter:url`, or anything against `PROJECTS`.
  - Existing drift: `index.html:15` has a trailing slash, while `:19` and `:38` don't. The two URLs are equivalent, so this is cosmetic.
- *Change:*
  - Assert that the duplicate tags agree with each other.
  - Assert the 5 derived values against `PROJECTS`.
  - Assert the 26 shared tags match `index.html`.
  - Align the `index.html` URLs.

  The heads stay hand-written and static (SEO-01).
- *Makes cheaper:* renaming a project or editing a cover alt. The test names the stale tag.

**REF-04 · The demo video figure is copy-pasted, with an unreachable branch** · Opinion · S · High
- *Files:* `src/components/DockSensePage.tsx:7-8,15-28` and `TheaterViewPage.tsx:5-6,17-30`; their two 33-line CSS modules, which differ only in one margin.
- *Evidence:* `demoVideoSrc` is a non-empty constant, so the `videoPlaceholder` branch never renders, yet `_videoPlaceholder_` ships in both CSS chunks.
- *Change:*
  - Add `src/components/projects/ProjectVideo.tsx` + `.module.css` (props `src`, `poster`, `label`, `caption`, `className`), without the placeholder.
  - Use it on both pages and `git rm` the two page CSS modules.
  - Update `tests/assets.test.mjs:29-30`, which greps the page source for `poster={demoPosterSrc}`.
- *Makes cheaper:* adding a video to a third project becomes one line.
- *Test:* `docksense.spec.ts`, `theaterview.spec.ts`, `video-posters.spec.ts`. Keep the `aria-label` text unchanged.

**PERF-15 · Oversized brand PNGs; the hidden theme variant always downloads** · Defect · S · High
- *Files:* `src/components/BrandCarousel.tsx:13,15,23,54-62`; `public/brands/amazon.png`, `codex.png`, `claude-code.png`.
- *Evidence:*
  - `amazon.png` is 432 px wide (24.7 KB) for a 104 px slot, `codex.png` is 385 px for 40 px, and `claude-code.png` is 266 px for 40 px. At 2× WebP they would total about 9.4 KB instead of 46 KB.
  - In light mode, `amazon-dark.svg` (4.4 KB) downloads at 0 px wide. In dark mode, `amazon.png` does.
  - `loading="lazy"` prevents `display:none` images from loading; this was verified on the hidden Featured Work images.
- *Change:* resize the three PNGs to 2× display size, keeping their filenames since they are public URLs. Add `loading="lazy"` to the theme-only `<img>`s.
- *Test:* the brand-strip spec checks that `amazon-dark.svg` is not requested in light mode.

**PERF-16 · The home featured image's `sizes` is too large at DPR 3** · Defect · S · High
- *Files:* `src/components/projects/ProjectPreview.tsx:28-30`.
- *Evidence:* at 390 px DPR 3 the image renders 251 px wide, but `sizes` gives about 350 px. So it loads the 1440w original (21,364 B) instead of the 800w (8,000 B). It's not the LCP element.
- *Change:* subtract the `.media` padding in the index-0 mobile `sizes`.
- *Test:* a DPR 3 case in `responsive-images.spec.ts`.

**PERF-17 · Analytics are bundled into the shared chunk** · Defect · S · High
- *Files:* `src/mountPage.tsx:4-5,30-31`.
- *Evidence:* loading `@vercel/analytics` and `@vercel/speed-insights` through a dynamic import after `load` makes `mountPage` 337.12 KB / 111.64 KB gz (−3.6 KB raw, −1.06 KB gz). Their beacon scripts already load late.
- *Change:* a dynamic import of a small module that calls `inject()` and `injectSpeedInsights()` on `load`.
- *Risk:* visits that bounce before `load` aren't counted. This is the smallest win in the list; do it only alongside PERF-09.
- *Test:* a manual check on a Vercel preview.

**DEAD-04 · Unreachable alternating-row layout in `ProjectPreview`** · Opinion · S · High
- *Files:* `src/components/projects/ProjectPreview.module.css:95-97,104-106`; `ProjectPreview.tsx:8,12,16`.
- *Evidence:* the only call sites are `App.tsx:116` (index 0, featured) and `ProjectCarousel.tsx:140` (`compact`). So `.preview:nth-child(odd):not(.featured):not(.card)` can never match, yet both rules are in the built `main-*.css`. It has been unreachable since ff014c5.
- *Change:* delete those two rules. Optionally derive `card` from `index !== 0` and drop the `compact` prop. Keep the mobile `.preview` gap and padding (L101-102), which are still live.
- *Test:* `project-carousel`, `portfolio` and `layout-stability` specs.

**DEAD-05 · Unused `--space-28` token** · Opinion · S · High
- *Files:* `src/styles/tokens.css:52`.
- *Evidence:* it appears nowhere else. It was defined in 87fec5b and never used.
- *Change:* delete the line. *Test:* `npm test`.

**DEAD-06 · Dead code in the Launch Console demo source** · Opinion · S · High
- *Files:* `demos/launch-console/main.js` `debounce` (`:211`), `playNukeAlarm` (`:1073`), `playTickBeep` (`:1111`) and `setBarState` (`:1297`); `styles.css` `.guard-label-sub` (`:~386`).
- *Evidence:* each function is defined once and never called. Terser already drops all four, and a fresh minify equals the committed `main.min.js`. CSSO keeps the class. The empty `catch` at `:1237` is an intentional guard, so leave it.
- *Change:* delete them, run `npm run build:demo` and commit the regenerated `public/interactive/launch-console/*`. Only the CSS should change.
- *Risk:* `/interactive/launch-console/` is a public URL, but its behaviour is unchanged.
- *Test:* `tests/browser/launch-console.spec.ts`.

**DEAD-07 · `READMEs/CARD_USAGE.md` documents a deleted component** · Defect (misleading doc) · S · High
- *Evidence:* `src/components/Card.tsx` was deleted in 8265f73. The doc's examples use Tailwind classes and Skills/Hobbies/Showcase components that no longer exist.
- *Change:* `git mv` it to `docs/archive/card-usage.md`, or `git rm` it; history keeps it either way.

**LEGACY-02 · `vercel.json` uses the deprecated `builds` form** · Opinion · S · Medium
- *Files:* `vercel.json:7-15`.
- *Evidence:* Vercel's `vercel.json` docs list `builds` under Legacy ("We recommend against using this property"). It overrides the project's Build & Development settings. `@vercel/static-build` runs `npm run build`, because there's no `vercel-build` script. The file has been unchanged since the Initial Commit.
- *Change:* replace `builds` with `"framework": "vite", "buildCommand": "npm run build", "outputDirectory": "dist"`. Keep `headers`, `redirects` and `git`.
- *Risk:* this changes the deploy pipeline. Verify on a manual preview deployment: the 404 page, `/interactive/launch-console/`, headers and redirects.
- *Test:* post-deploy `curl -I` on `/`, `/nope`, `/landingpage` and `/container-update-helper.html`.

**LEGACY-04 · `tsconfig.json` is a template leftover** · Opinion · S–M · High
- *Files:* `tsconfig.json:4-5,9,13`; it has no `include`.
- *Evidence:*
  - `experimentalDecorators` and `useDefineForClassFields: false` came with the Initial Commit, and there are no classes or decorators in `src`.
  - With no `include`, tsc parses local `dist/**/*.js`, `demos/`, `public/theme-init.js` and `scripts/`: 615 files in 2.07 s. Scoped, it's 460 files in 1.34 s.
  - `types: ["node"]` lets Node globals (`process`, `Buffer`) type-check in browser code; `setTimeout` already types as `NodeJS.Timeout` (`ProjectCarousel.tsx:19`). `src` passes with `types: []`.
- *Change:*
  - Add `"include": ["src", "tests", "vite.config.ts", "playwright.config.ts"]`.
  - Drop the decorator and class-field options and `allowJs`.
  - Better: split into `tsconfig.app.json` (`src`, `types: []`) and `tsconfig.node.json` (configs and tests), with `typecheck` running both.
- *Test:* `npm run typecheck`.

**LEGACY-05 · ESLint gives Node globals to browser code and skips the demo** · Opinion · S · High
- *Files:* `eslint.config.js:10,18`.
- *Evidence:*
  - Browser and Node globals apply to every file, including `public/theme-init.js`.
  - `demos/launch-console/**` is ignored; `eslint --no-ignore` on it reports 6 errors (5 unused variables, which are DEAD-06, and 1 intentional empty `catch`).
  - `scripts/` and `tests/` are already linted.
- *Change:* use browser globals for `src/**`, `public/*.js` and `demos/**`, and Node globals for `scripts/**`, `tests/**` and `*.config.*`. Lint `demos/` once DEAD-06 is done, with a `// eslint-disable-next-line no-empty` and a reason at `:1237`.
- *Test:* `npm run lint`.

**LEGACY-06 · Committed demo output has no sync guard** · Opinion · S · High
- *Evidence:* deploys rebuild `public/interactive/launch-console/` through `npm run build`, while `npm run dev` and `launch-console.spec.ts` use the committed copy. Phase 0 confirmed the copy is in sync today, but no test checks that.
- *Change:* keep it committed, since the dev server and tests depend on it. Add `tests/demo-sync.test.mjs`, which minifies `demos/` in memory with the same Terser and CSSO options and compares the result with the committed files. The alternative (gitignore the output and add `predev`) makes every fresh clone depend on a build step.
- *Risk:* none. `/interactive/launch-console/*` stays a public URL and a redirect target.

**LEGACY-08 · No browser test runs against the production build, and there's no CI** · Opinion · M · High
- *Files:* `playwright.config.ts:4,11-15`; `.gitignore` `/test-results/`.
- *Evidence:*
  - The `webServer` is `npm run dev`, and there's no `.github/`.
  - Untested in the production build: chunking, the lazy Motion chunk, `build:demo`, `strip-ds-store` (LEGACY-07 went unnoticed for this reason), and `vercel.json` headers and redirects. `vite preview` doesn't apply `vercel.json` anyway.
  - `outputDir` is `/tmp/portfolio-test-results`, so the `/test-results/` ignore line is stale.
- *Change:* add `playwright.prod.config.ts` (build, then `vite preview --port 4173 --strictPort`) running a smoke subset: not-found, launch-console, lazy-motion and meta. Keep a post-deploy `curl -I` checklist in the README for header and redirect behaviour.

**LEGACY-09 · `/landingpage/` (trailing slash) returns 404** · Defect · S · Medium
- *Evidence:* on production, `/landingpage` and `/landingpage/index.html` return 308, and `/landingpage/` returns 404. This branch has the same `source: "/landingpage/:path*"`. It couldn't be tested on this branch, because its deploys are disabled.
- *Change:* add `{"source": "/landingpage/", "destination": "/interactive/launch-console/", "permanent": true}` before the wildcard rule.
- *Test:* post-deploy `curl -I /landingpage/`.

**LEGACY-10 · No root README; `READMEs/` is stale** · Opinion · S · High
- *Evidence:*
  - There is no `/README.md`, so the repository page shows nothing.
  - In `READMEs/README.md`:
    - `:26` says `scripts/` holds demo and favicon tools, but it has 5 tools;
    - `:27` says tests are theme-init only, but there are also assets, meta and tokens tests;
    - there's no commands section.
  - In `READMEs/SECURITY.md`:
    - `:42,73` justify `'unsafe-inline'` with Tailwind, which was removed;
    - `:56` says GitHub Pages reads `_headers`;
    - `:15,34` present the XSS and FLoC headers as current.
  - GitHub treats a file named `SECURITY.md` as a vulnerability-reporting policy.
- *Change (proposed homes):*

  | File | Kind | Home |
  | --- | --- | --- |
  | `READMEs/README.md` | Live | `git mv` to `/README.md`, refresh it, add commands plus a "Deploying" section copied from `PLAN.md:53-62` |
  | `READMEs/SECURITY.md` | Live, stale | `git mv` to `docs/security-headers.md`, rewrite to match `vercel.json` after LEGACY-01/03 |
  | `READMEs/CARD_USAGE.md` | Dead | `docs/archive/` or delete (DEAD-07) |
  | `READMEs/PUSH.md` | Local, gitignored | Leave as is |
  | `PLAN.md` | Historical | `docs/archive/2026-10-redesign-plan.md` (LEGACY-11) |
  | `docs/ux-audit.md`, `docs/code-audit.md` | Historical record | Stay in `docs/` |
  | `docs/project-cover-artwork.md` | Live | Stays (LEGACY-12) |

  The empty `READMEs/` folder then goes. The archive keeps all history.

**LEGACY-11 · `PLAN.md` is a historical log at the root that contradicts itself** · Opinion · S · High
- *Evidence:*
  - `:10` says the carousel and the decorative cursor were removed, but `:49`, `:148` and `:251-259` re-add a carousel and a triangle cursor.
  - `cursor.css` is live: `global.css:10` imports it, and it references both `public/cursors/*.svg`.
  - `:3` says release is pending.
  - The only live instructions are the branch, deploy and merge-commit workflow at `:53-62`.
- *Change:*
  - Copy `:53-62` into the README.
  - `git mv PLAN.md docs/archive/2026-10-redesign-plan.md`.
  - Update the 4 references in `docs/ux-audit.md`.
  - Add one line under its status noting that the later follow-ups supersede `:10`.
- *Risk:* local tooling outside the repo may refer to `PLAN.md` by path.

**LEGACY-12 · The cover-artwork doc is partial** · Opinion · S · High
- *Evidence:* `docs/project-cover-artwork.md` has sections only for DockSense and NetSwitch, while 6 projects have pixel covers.
- *Change:* add the other 4, or state that only these two are documented.

**LEGACY-13 · The standalone demo page is indexable** · Opinion · S · Low
- *Evidence:* `demos/launch-console/index.html` has neither `robots` nor `canonical`. The page is reachable through the iframe, a direct link (`LaunchConsolePage.tsx:65`) and the `/landingpage` redirect. It isn't in the sitemap.
- *Change:* add `<link rel="canonical" href="https://hairiljohan.me/launch-console.html">` (or `noindex`), then run `npm run build:demo`. This is a judgement call about search results.

**PERF-18 · InViewTitle rebuilds its observer when the viewport height changes** · Opinion · S · Medium · *Vendored (Arc)*
- *Files:* `src/components/arc/in-view-title/in-view-title.tsx:17-21,43,46,59-60`.
- *Correction from the re-check:* this is overstated. It re-renders only when `innerHeight` changes, for example when the mobile URL bar collapses, not on every resize. Its scroll and resize listeners detach once each title has revealed, and they only read layout. The real cost is a new IntersectionObserver per height change, for up to 5 titles. It wasn't timed, and it's not worth a vendored edit unless it shows up in a profile.

**LEGACY-14 · Junk in the working tree (untracked, report only)** · Opinion · S · High
- *Evidence:*
  - 9 `.DS_Store` files.
  - An ignored `public/assets/` folder holding only `.DS_Store`. Vite merges it into the hashed `dist/assets/`, which matters for PERF-12.
  - An empty `src/components/arc/drawer/` folder (the Drawer was removed per `arc/README.md`).
- *Change:* delete them locally. None are tracked, so there's no commit.

## 4. Deletion manifest

Every file proposed for removal from git, using `git rm` so it stays recoverable from history.

| File | Size | Finding | Reference search | Public URL status |
| --- | --: | --- | --- | --- |
| `public/brands/anthropic.svg` | 1,563 B | DEAD-01 | 0 references in src, HTML entries, CSS `url()`, `src/data/*`, `responsive-images.json`, sitemap, robots, `vercel.json`, scripts, tests, demos and `public/interactive`; one comment mention only | Never on `main`, so never served. Safe |
| `public/brands/openai.svg` | 2,283 B | DEAD-01 | Same | Never on `main`. Safe |
| `public/social-card-dark.jpg` | 69,069 B | DEAD-02 | 0 references; every head uses `social-card-light.jpg` | Never on `main`, so never in a shared link. Safe |
| `vite-env.d.ts` (root) | 167 B | DEAD-03 | No `import.meta.env` or `VITE_` anywhere; typecheck passes without it | Not served |
| `public/_headers` | 535 B | LEGACY-01 | Only `READMEs/SECURITY.md:58` | Served at `/_headers` today (200, octet-stream). Not a link target; a 404 is the intent |
| `src/components/DockSensePage.module.css` | 33 lines | REF-04 | Imported only by `DockSensePage.tsx`; replaced by `ProjectVideo.module.css` | Not served (bundled) |
| `src/components/TheaterViewPage.module.css` | 33 lines | REF-04 | Imported only by `TheaterViewPage.tsx`; replaced as above | Not served (bundled) |
| `READMEs/CARD_USAGE.md` | 5,014 B | DEAD-07 | Documents a deleted component | Not served. Archiving is the alternative |

Moves only (`git mv`, with history kept): `PLAN.md` → `docs/archive/`, `READMEs/README.md` → `/README.md`, `READMEs/SECURITY.md` → `docs/security-headers.md`.

Untracked, to delete locally (listed, not deleted): 9 `.DS_Store` files, `public/assets/`, and the empty `src/components/arc/drawer/`.

**Kept despite looking legacy:**
- `public/cursors/*` and `cursor.css`: live.
- `public/interactive/launch-console/*`: a public URL and redirect target, needed by dev and tests.
- Both `vercel.json` redirects: they protect old inbound links. `/container-update-helper.html` still returns 200 on production today.

## 5. Vendored code: unused but kept

Following the vendored-code rule, none of these is proposed for removal. No vendored component or helper file is entirely unused.

- **beUI `lib/touch.ts`:** adds a `beui-touch-gesture` class that no CSS targets. It is imported by `bottom-sheet.tsx`, so it isn't "entirely unused". It has no runtime cost.
- **beUI `lib/ease.ts`:** six unused exports, all tree-shaken.
- **Arc `icon-morph.tsx`:** only `MenuIcon` is used. The other icons are tree-shaken, but the `.heart` CSS still ships (a few bytes).
- **Arc Button:** the `primary`, `danger` and `lg` CSS ship unused. Arc InViewTitle: the `word`, `line`, `tracking` and `wipe` branches ship in JS. Arc Tooltip: `side="bottom"` is never used.
- **beUI bottom sheet:** the multi-snap drag logic is unused, because the header passes `snapPoints={["auto"]}`.
- **Comment only:** `beui/shared-layout-bg.tsx:36` still says "Tailwind class". Fix it whenever that file is next touched.

## 6. What was checked and is fine

- **Files and dependencies:** every tracked `src/` file is imported, and every site-owned export is used. All npm dependencies and devDependencies are used:
  - `csso-cli` and `terser` by the demo build;
  - `@playwright/test` also by two generator scripts;
  - `@types/node` by the configs.

  The lockfile has nothing extraneous, and the removed Radix Dialog and Tailwind are gone.
- **CSS:**
  - All 26 CSS Modules: no defined-but-unread class and no `styles.x` without a class.
  - Every global class (`.text-link`, `.action-link`, `.tag-list`, `.hit-area`, `.sr-only`, …) is used.
  - No `@keyframes` is unused, and no rule block appears in two emitted CSS files.
  - The one unused custom property is DEAD-05.
- **Bundles:** Rollup duplicates no module across chunks, and lucide icons tree-shake per icon (2.6 KB).
- **Data and images:**
  - Every field of `Project`, `ProjectImage`, `Skill` and `Hobby` is read.
  - All 88 tracked `public/projects` files are referenced, and all 49 `-Nw.webp` variants match the manifest one-to-one.
  - Videos use `preload="metadata"` with posters.
- **Fonts:**
  - The 400, 500 and 600 weights are all used; 600 only in the two demos and `<strong>`.
  - Weights load on demand: home fetches 400 and 500, and NetSwitch adds 600.
  - Only the latin subset is imported, and the `.woff` fallbacks were never requested.
- **Heads:** the font preload `href` in all 9 built pages is the same hashed file the CSS uses (PERF-07 has not regressed). `theme-init.js` is 620 B and the only parser-blocking script, and no built HTML contains an inline script, so `script-src 'self'` holds.
- **Runtime:**
  - The carousel's scroll and resize work is rAF-coalesced and cleaned up.
  - `useDarkClass` has one shared observer (CODE-02 has not regressed).
  - The bottom sheet, folder, segmented control, focus trap and hover hooks remove their listeners.
  - The marquee is a pausable compositor transform.
  - The theme fade produced no frame over 17 ms at 4× CPU.
- **Previous fixes:** CLS is 0–0.001, so PERF-02 has not regressed. The shared chunk is 112.70 KB gz, matching the 112.7 recorded for PERF-03 (a).
- **Theme logic:** responsibilities are clear and don't overlap. `theme.ts` holds the rule, `useTheme` is the only writer, `useDarkClass` is the only reader, and `theme-init.js` applies the theme before paint.
- **Sitemap and robots:** the sitemap lists exactly the 8 real pages, each matching its canonical. `404.html` is `noindex`, and `robots.txt` points to the sitemap.
- **Kept on purpose:**
  - `tests/browser/meta.spec.ts`: it guards SEO-01 against a returning runtime meta layer.
  - `git.deploymentEnabled.portfolio-redesign: false`: intentional per PLAN.md.
- **Redirect change at merge, intentional:** production sends `/landingpage/*` to `/legacy/landingpage/`, and this branch sends it to `/interactive/launch-console/` (9df498d). The retired `/network%20checker/*` redirect will 404 after the merge (c4579f4), also by choice.

## 7. Not verified

- Production behaviour of this branch's `vercel.json`, because its deploys are disabled. LEGACY-09 was measured on `main`, which uses the same source pattern.
- Brotli timings on production, real devices, WebKit performance and INP. All timings are local Chromium with throttling.
- The visual quality of PERF-14's re-encodes.
- That PERF-10's lazy tooltip passes `component-polish.spec`. Only its byte savings were prototyped.
- Whether `style-src 'unsafe-inline'` can go. That needs a report-only CSP run, because Motion and Radix may set inline styles.
- The live Vercel project's Build & Development settings, and whether its build logs warn about `builds` (this needs authenticated access).
- Whether the Vercel `vite` preset would add `immutable` caching for `/assets/*` on its own, which matters for LEGACY-02 versus PERF-12. Set the header explicitly either way.
- The cause of the one Playwright flake (`project-carousel.spec.ts:66` under CPU load). It passed 6/6 in isolation.
