# Portfolio UI/UX and code audit

Date: 1 December 2026 · Branch: `portfolio-redesign` · Audited at `756f223`; all findings since implemented (see Implementation status).

**Scope:** code quality and UI/UX best practice: accessibility, interaction, motion, visual system, responsive behaviour and performance. Positioning, copywriting and case-study content are out of scope by request. They're noted briefly in Appendix A so they aren't lost.

## How this was checked

| Check | Result |
| --- | --- |
| `npm run lint` | Pass, no output |
| `npm run typecheck` | Pass, no output |
| Production build (`vite build` into a temp folder, so `public/` and `dist/` were not touched) | Pass. Sizes under PERF |
| axe (`@axe-core/playwright`, Chromium), 8 routes plus an unknown URL × light/dark × reduced/full motion, tags `wcag2a/aa, wcag21a/aa, wcag22aa, best-practice`, after scrolling so in-view animations fire | 1 rule fails on 4 pages (A11Y-03). Everything else passes |
| Layout probes at 375 / 768 / 1280 / 1920 px | No horizontal scroll or overflow on any page or width |
| Keyboard-only tab walk (home and NetSwitch, desktop and mobile) | Logical order, visible ring on every stop, skip link works |
| `prefers-reduced-motion` | Respected at CSS, Motion and programmatic-scroll level |
| 200% zoom (640 × 450 CSS px) and the WCAG 1.4.12 text-spacing override | No horizontal scroll, no clipped content |
| Slow 4G plus 4× CPU, 390 px mobile, `vite preview` | LCP and CLS under PERF. `vite preview` doesn't gzip, so transfer sizes are pessimistic compared with Vercel |
| Contrast | Computed from `src/styles/tokens.css` |
| Hardcoded values | grep inventory of every `*.css` in `src/` (section 3) |

**Not verified:** a real iOS Safari device, a real screen reader (VoiceOver/NVDA), the hosted Vercel 404 and compression behaviour, and field Core Web Vitals. The Launch Console iframe was excluded from axe, as in the existing suite.

The audit screenshots were kept in a temporary session folder that has since been cleared (the machine was restarted). Appendix B describes how to regenerate them.

---

## Implementation status (1 December 2026)

27 of 29 findings are fully fixed on `portfolio-redesign`. PERF-03 is partly fixed by choice, and RESP-01's fix was removed at your request (see their rows). Each change is its own commit, and each passed unit tests, lint, typecheck, the production build and the full Playwright suite in Chromium and WebKit before it was pushed.

A first pass claimed all 29 were fixed. An independent re-check, which re-ran the audit's measurements against the current code, showed that overstated three findings (SYS-01, PERF-01, PERF-04) and that two proposed tests were missing. Those gaps are now closed; where a finding needed a second commit, both are listed. The suite now has 240 browser tests (up from 142) and 16 unit tests.

Re-measured on the production build (slow 4G, 4× CPU, 390 px phone): layout shift is 0.000 on every project page (was 0.080–0.116) and 0.001 on home (was 0.003). The shared JavaScript chunk is 112.7 KB gzip (was 135.5). axe reports zero violations on all 9 pages in both themes and both motion modes. Nothing overflows at 375–1920 px or at 200% zoom, and no target is under 44 px, no text is under 13 px, and no line is over 72 characters.

| ID | Commit | Outcome |
| --- | --- | --- |
| A11Y-01 | `51d5298` | Pause/play toggle on the logo strip; the focus-to-stop tab stop now exists only in the static reduced-motion layout |
| A11Y-02 | `323078e` | `--color-focus` token (`#f04b99` in dark); the chosen accent is unchanged |
| A11Y-03 | `d69be79` | Gallery buttons are named by their visible text; the axe scan now includes `wcag21a`, `wcag22aa` and `best-practice` |
| PERF-02 | `eb9fb8d` | Project figures reserve their box before load (image-driven CLS is now 0) |
| PERF-01 | `02adb7b`, `56960f5` | Your 1200 × 630 cards (from `b12cb0a`) re-encoded from ~750 KB PNG to 69–81 KB JPEG. Each project page now has its own card (32–82 KB), rendered by `scripts/generate-social-cards.mjs` from its cover art; the home page keeps yours |
| SYS-01 | `87fec5b`, `26f6b62` | Type, spacing, radius, motion, scrim, shadow and media-colour tokens across all CSS, including vendored Arc/beUI (exact values; near-duplicates snapped by at most 1.6 px). The first pass missed four animation durations and the vendored files. Guard tests now cover colours, type, rem spacing, radii and durations. Deliberately literal, and documented: pixel-tuned control geometry in the segmented control, arrow link and folder; vendored timings coupled to JS constants; and `#000` in alpha masks |
| CMP-01 | `e9ba623` | ↗ only on off-site links; one hover rule per link family; LinkedIn/GitHub are peer buttons; shared `.tag-list`. The hero CTA keeps its distinct beUI style, because `docs/archive/2026-10-redesign-plan.md` records it as your choice (only its icon changed, in VIS-04) |
| CMP-02 | `6a76718` | "products" emphasised by weight and colour instead of an underline. **This replaces the underline you added in `756f223`.** Restore it if you prefer it |
| A11Y-04 | `102bfc5` | New-tab links include visually hidden "(opens in a new tab)" text |
| A11Y-05 | `71e59b5` | Invisible 44 px hit areas on small text links, with no layout change |
| PERF-05 | `418c68c` | Demos re-encoded at 1080p (4.6 → 2.0 MB, 10.5 → 3.5 MB) with WebP posters |
| PERF-04 | `ee5d641`, `233e0a9` | `scripts/generate-responsive-images.mjs` (uses the `cwebp` CLI) writes 800w/1600w variants and a manifest; `srcset`/`sizes` on every project image. TheaterView's PNG screenshots, which the WebP-only pipeline had skipped, are now WebP (128 → 17 KB each); a test keeps every project image WebP |
| IA-01 | `78b7f6b` | `404.html` entry with the site header and navigation; Vite `appType: "mpa"` so dev and preview return 404 for unknown URLs |
| SEO-01 | `c4a6354` | Static HTML heads are the single metadata source (`name="twitter:*"`); the runtime meta layer was removed |
| PERF-03 | `259fee9` | **Partly fixed, by choice.** Option (a): `LazyMotion` + `m` takes the shared chunk from 132.5 to 112.6 KB gzip, with features loaded in parallel. Option (b), build-time prerendering, was assessed and deferred. About 12 components render from browser-only state (reduced motion, storage, the theme class). The beUI `TextReveal` hero name would server-render at opacity 0. Dark-theme visitors would download each theme-aware image twice unless `ProjectImage` moves to `<picture>`. That's a multi-hour change with behaviour tradeoffs, for roughly 1 s faster first paint on slow mobile only. Pages still render on the client: first paint is 1.2–1.4 s on slow 4G |
| RESP-01 | `5eb52c3`, reverted | **Not addressed, at your request.** A phone-only "Featured work" row was added under the hero, then removed on 2 December 2026 so the brand strip follows the hero directly on phones. On a 375 px phone the showcase again starts several screens down; the hero's "View projects" button links straight to it |
| VIS-01 | `1e9979d` | "Selected projects" uses the standard h2 size and intro layout |
| VIS-02 | `b78c4f3` | `--measure: 68ch` on prose, demo text and captions |
| VIS-03 | `165944e` | 13 px minimum text size; the 12 px token was removed |
| A11Y-07 | `0bf042c` | Removed `aria-roledescription="carousel"` from the logo strip |
| A11Y-06 | `cd6c743` | The visible count stays live; screen readers get one announcement after scrolling settles |
| INT-01 | `4356d99` | Pressed states for button-style, text, nav and footer links |
| MOT-01 | `9d282cc` | Removed the 250 ms reveal lead-in; your tuned trigger position and fade are unchanged |
| CODE-01 | `d47e6aa` | Arc Button base rule wrapped in `:where()`, so overrides no longer need `!important`; guard test added |
| CODE-02 | `195d09c` | Shared `src/theme.ts` rule. **This fixed a real divergence:** for an unrecognised stored value, the pre-paint script chose light while the hook followed the system. Images now share one class observer |
| PERF-06 | `00a802d`, `9b58c98` | **Correction:** git already ignores `.DS_Store`, so Vercel's git-based deploys never contained them. Only a local `dist/` did. The build now strips them anyway, with a unit test |
| PERF-07 | `39088b3` | The regular Inter weight is preloaded on every page, using the same hashed file as the CSS |
| VIS-04 | `034401d` | Solid chevron at rest on the hero CTA; the dotted trail still plays on hover and focus |
| VIS-05 | `be89a00` | 64 px phone header (desktop stays at 100 px) |

Found during the re-check (not in the original audit):

| Issue | Commit | Outcome |
| --- | --- | --- |
| Demo radios had no focus ring in Safari | `881e52d` | WebKit doesn't match `:focus-visible` on a radio moved with arrow keys, so the NetSwitch and DockSense scenario options had no visible focus (WCAG 2.4.7). A small input-modality tracker (`data-input` on `<html>`) rings focused radios while the keyboard is in use, with no ring after mouse clicks. Tested in WebKit |
| Proposed regression tests missing | `9b58c98` | Added the axe scan with motion on (after scrolling to the bottom) and the `.DS_Store` build-step test. Two other proposals are covered by equivalents: label-in-name by the axe scan, and mobile order by the Featured work test |

Test-only fixes made along the way:
- `d4b524c`: the image-loading test hung on the hidden dark-only Amazon logo. This failure predated the audit fixes.
- `b8e8aa5`: the menu scroll-restore test sampled the scroll position while WebKit was still settling a smooth anchor scroll.

Still not verified: real iOS Safari, real screen readers, and the hosted Vercel 404 and compression behaviour. Not done: build-time prerendering (PERF-03 option b), a `SiteLink` component (section 6; the same rules live in shared CSS classes instead), and generated video posters (they were made by hand with ffmpeg). Appendix A (content) is unchanged and out of scope.

---

## 1. Executive summary

- **The codebase is in good shape.** Lint and types are clean, there's no overflow at any width or zoom, every keyboard stop shows a focus ring, landmarks and headings are correct, reduced motion is handled at three layers, the theme initialises before first paint, and the home page has CLS 0.
- **Three WCAG A/AA defects, each a small fix:**
  - The auto-scrolling logo strip can't be paused on touch (2.2.2).
  - The dark-mode focus ring is 2.81:1 on surface panels (1.4.11).
  - The gallery buttons' accessible names don't match their visible labels (2.5.3).
- **Project pages shift as their hero image loads.** CLS is 0.116 on TheaterView, over the 0.1 "good" threshold, and about 0.08 on NetSwitch and Launch Console, because the image box isn't reserved before it loads.
- **The design-token layer is thin.** Colours are tokenised, but there are 27 distinct `font-size` declarations, 37 distinct spacing values, 16 radius variants and 9 durations. Breakpoints are copied into 10 places, including one in JavaScript. Theme-specific colours are hardcoded in `ProjectPreview.module.css`, which bypasses both the theme tokens and the theme fade.
- **Link patterns are inconsistent.** The ↗ "external" icon appears on internal links, new-tab links don't say so, there are three different hover rules, text links are 21–25 px tall, and decorative underlined text looks like a link.
- **Asset delivery is unoptimised:**
  - A 4.7 MB social card.
  - No `srcset`; 1448–3004 px images shown in 295–760 px slots.
  - Demo videos with no `poster`, one of them 10.5 MB.
  - 135 KB gz of shared JS on every page, rendered entirely on the client.

**The three changes that would matter most:**
1. **Fix the three accessibility failures,** all S effort (A11Y-01, A11Y-02, A11Y-03).
2. **Reserve image space on project pages and right-size assets** (PERF-02, then PERF-01, PERF-04 and PERF-05).
3. **Fill out the token layer and add one link component** (SYS-01, CMP-01). This fixes most of the Medium findings in one pass and stops them coming back.

## 2. Scorecard

| Area | Score | Reason |
| --- | :-: | --- |
| Accessibility | 4/5 | Strong foundations; 3 specific A/AA failures plus a few lesser issues |
| Interaction & motion | 4/5 | Purposeful, reduced-motion safe, keyboard carousel; logo strip can't be paused on touch, no `:active` states |
| Visual design & consistency | 3/5 | Calm, coherent look; inconsistent link styles, 12 px text, an inverted heading size, long lines |
| Design system / tokens | 2/5 | Colour tokens are good; type, spacing, radius, motion and breakpoints are mostly literals |
| Performance | 3/5 | Home is fast and stable; project-page CLS, no responsive images, heavy shared bundle, 4.7 MB OG image |
| Responsive | 4/5 | Designed mobile layout and bottom sheet, no overflow anywhere; content priority on mobile is the open question |
| Navigation & IA mechanics | 4/5 | Back / all / next links on every project; no 404 page; duplicated meta tags |
| Code quality | 4/5 | Typed data model, shared shell, documented vendored components; some `!important` and duplicated theme logic |

## 3. Site map and design-token inventory

**Pages:** `index.html` (home) plus 7 project entries (`launch-console`, `netswitch`, `docksense`, `repowatch`, `tabula`, `theaterview`, `logit`). Each is mounted through `src/mountPage.tsx`, which applies `META[key]` and adds Vercel Analytics and Speed Insights. There's no 404 entry.

**Shared layout:** `layout/Header.tsx` (skip link, logo, desktop nav with `SharedLayoutBg`, `SegmentedControl` theme picker, mobile `BottomSheet` menu) and `layout/Footer.tsx`. Project pages use `projects/ProjectShell.tsx` (intro, hero figure, `ProjectSection`, `ProjectNotes`, prev/all/next nav).

**Reusable components:** `ProjectPreview`, `ProjectCarousel`, `ProjectImage` (theme-aware `src`), `ScreenshotFolder` → beUI `ProjectFolder` (modal gallery), `BrandCarousel`, `NetSwitchDemo`, `DockSenseDemo`. Vendored libraries: Arc (`button`, `segmented-control`, `tooltip`, `in-view-title`, `icon-morph`) and beUI (`text-reveal`, `expanding-arrow-link`, `bottom-sheet`, `shared-layout-bg`, `project-folder`).

**Tokens** (`src/styles/tokens.css`, plus Arc's scoped mapping in `components/arc/foundation.css`):

| Category | Tokenised | Hardcoded instead |
| --- | --- | --- |
| Colour | 10 semantic colours × 2 themes, registered with `@property` for the theme fade | `#dfe5df`, `#202822` (featured/pixel media bg, `ProjectPreview.module.css:72,75,145`), `#ffcf70` signal (`:147`), Arc `--danger` `#b43232`/`#ff9292`, bottom-sheet scrims `rgb(0 0 0 / 38%)`/`12%` |
| Type scale | `--font-body` only | **27** distinct `font-size` declarations: 0.75, 0.8, 0.8125, 0.875, 0.9375, 1, 1.05, 1.0625, 1.125, 1.15, 1.25, 1.4, 1.6 rem plus several `clamp()`s |
| Spacing | `--space-section` (and Arc's scoped `--space-2…5`) | **37** distinct rem values across margin/padding/gap (0.25 → 8 rem, including near-duplicates such as 0.6/0.65, 1.2/1.25, 1.6/1.65, 1.7/1.75, 2.2/2.25) |
| Radius | `--radius-media` (12px), `--radius-control` (999px) | 4, 6, 7, 8, 12, 16, 18, 24 px, 50%, 100px, 999px literals (16 variants in all) |
| Shadow | `--shadow-media` | Arc `--shadow-resting`, sheet shadows |
| Motion | `--duration-fast` (180ms), `--ease-standard` | 120, 200, 260, 320, 350, 760, 1100 ms literals |
| Breakpoints | none | `max-width: 700px` ×7, `600px` ×2, `380px` ×1, and `min-width: 701px` in JS (`Header.tsx:44`) |

## 4. Findings

Severity: **Critical** = fails WCAG A/AA or blocks users · **High** = clearly hurts UX or a Core Web Vital · **Medium** · **Low/Polish**. Effort: S (< 1 h) / M (half-day) / L (1+ days). Type: **Defect** (bug, accessibility failure, measurable problem) or **Opinion** (design judgement).

### Summary table

| ID | Area | Page(s) | Sev. | Effort | Type | Issue |
| --- | --- | --- | --- | :-: | --- | --- |
| A11Y-01 | Motion / a11y | Home | Critical | S | Defect | Infinite logo marquee has no pause on touch (WCAG 2.2.2) |
| A11Y-02 | A11y / colour | All (dark) | Critical | S | Defect | Focus ring 2.81:1 on `--color-surface`, 2.58:1 on featured media (WCAG 1.4.11) |
| A11Y-03 | A11y | NetSwitch, DockSense, LogIt, RepoWatch | Critical | S | Defect | Gallery button name ≠ visible label (axe `label-content-name-mismatch`, WCAG 2.5.3) |
| PERF-02 | CLS | Project pages | High | S | Defect | Hero figure shifts content: CLS 0.116 / 0.084 / 0.080 |
| PERF-01 | Assets / sharing | All | High | S | Defect | 4.7 MB, 2400 × 1260 social card; same card on every page |
| SYS-01 | Design system | All | Medium | M | Defect | Type, spacing, radius, motion and breakpoint values are mostly literals |
| CMP-01 | Consistency | All | Medium | S | Defect | ↗ icon on internal links; three link hover rules; peer links styled differently |
| CMP-02 | Affordance | Home | Medium | S | Defect | Underlined non-link text in the logo-strip heading |
| A11Y-04 | A11y | Home, Launch Console | Medium | S | Defect | New-tab links don't announce it |
| A11Y-05 | Touch targets | All | Medium | S | Defect | Text links 21–25 px tall |
| PERF-03 | JS | All | Medium | M–L | Defect | 135 KB gz shared chunk on every page; client-only render |
| PERF-04 | Images | All | Medium | M | Defect | No `srcset`; images 2–5× wider than their slot |
| PERF-05 | Video | DockSense, TheaterView | Medium | S | Defect | No `poster`; 10.5 MB and 4.6 MB MP4s |
| IA-01 | Navigation | Site | Medium | S | Defect | No custom 404; dead end with no way back |
| RESP-01 | Responsive / IA | Home | Medium | S | Opinion | Projects start 3,244 px down at 375 px |
| VIS-01 | Hierarchy | Home | Medium | S | Opinion | "Selected projects" h2 is 17 px; other h2s are 29–44 px |
| VIS-02 | Typography | NetSwitch, DockSense | Medium | S | Defect | Lines of 104–128 characters |
| VIS-03 | Typography | All | Medium | S | Opinion | Tags, notes and gallery meta at 12 px |
| SEO-01 | Meta | All | Medium | S | Defect | Twitter tags duplicated (`property=` static, `name=` at runtime) |
| A11Y-06 | A11y | Home | Low | S | Defect | Carousel count live region announces during every scroll |
| A11Y-07 | A11y | Home | Low | S | Defect | `aria-roledescription="carousel"` on a control-less marquee |
| INT-01 | States | All | Low | S | Defect | No `:active` state on links or `.action-link` |
| MOT-01 | Motion | Home | Low | — | Opinion | Section headings sit at opacity 0 until scrolled |
| CODE-01 | Code | Header, carousel | Low | S | Defect | `!important` used to override vendored component styles |
| CODE-02 | Code | All | Low | S | Opinion | Theme detection implemented twice; one MutationObserver per image |
| PERF-06 | Hygiene | Build | Low | S | Defect | `.DS_Store` files deployed from `public/` |
| PERF-07 | Fonts | All | Low | S | Opinion | Three Inter weights, none preloaded; minor FOUT |
| VIS-04 | Visual | Home | Low | S | Opinion | Hero CTA dot icon reads as a loading spinner |
| VIS-05 | Layout | All | Low | S | Opinion | Sticky header 100 / 80 px; 18% of the viewport at 200% zoom |

### Critical

**A11Y-01 · Logo marquee can't be paused on touch** · Home · Critical · S · Defect
- *Evidence:* `BrandCarousel.module.css:22` runs `travel 52s linear infinite`. It pauses only on hover with a fine pointer (`:68-71`) or when keyboard focus lands on the strip (`:58-67`). Touch users have no pause mechanism, and keyboard users can't discover one. It does stop under reduced motion (`:82-93`).
- *Why it matters:* WCAG 2.2.2 (Level A) requires a pause for auto-moving content that runs longer than 5 s. Constant motion near the hero also pulls attention from the primary actions.
- *Fix:* add a visible pause/play toggle, then remove the `tabIndex={0}` tab stop at `BrandCarousel.tsx:28`. It exists only to stop the animation.
  ```tsx
  const [paused, setPaused] = useState(false);
  <button type="button" className={styles.toggle} aria-pressed={paused} onClick={() => setPaused(p => !p)}>
    {paused ? <Play aria-hidden /> : <Pause aria-hidden />}<span className="sr-only">{paused ? "Play" : "Pause"} logo animation</span>
  </button>
  <div className={styles.track} data-paused={paused || undefined}>
  ```
  ```css
  .track[data-paused] { animation-play-state: paused; }
  ```

**A11Y-02 · Dark-mode focus ring is under 3:1 on surface panels** · All pages, dark · Critical · S · Defect
- *Evidence:* `base.css:29-32` draws every focus ring in `--color-accent`, which is `rgb(197,0,106)` in dark mode (`tokens.css:29`). It reaches 3.18:1 on `--color-background`, but only **2.81:1** on `--color-surface #1c201d` (the Contact section and the NetSwitch/DockSense demo panels) and **2.58:1** on `#202822` (featured and pixel-cover media). The in-button ring at `foundation.css:31-34` sits on `--surface` (`#222723`) and is lower still. Screenshot: `focus-contact-dark.png`.
- *Fix:* a dedicated focus token. Your chosen magenta accent stays the same:
  ```css
  :root      { --color-focus: var(--color-accent); }
  :root.dark { --color-focus: #f04b99; } /* 5.48:1 on bg, 4.85:1 on surface */
  :focus-visible { outline: 2px solid var(--color-focus); }
  .arc-controls button:focus-visible { outline-color: var(--color-focus); }
  ```

**A11Y-03 · Gallery button name doesn't match its visible label** · NetSwitch, DockSense, LogIt, RepoWatch · Critical · S · Defect
- *Evidence:* axe `label-content-name-mismatch` (serious) fires in all 4 theme/motion runs. The accessible name is "Open USB setup gallery" while the visible text reads "USB setup · 2 images · Open gallery". The name is set at `ScreenshotFolder.tsx:22`.
- *Why it matters:* WCAG 2.5.3 (A). A voice-control user who says "click Open gallery" gets no match.
- *Fix:* remove `ariaLabel` so the name comes from the visible text, or keep the visible words in order: ``ariaLabel={`${title}, ${images.length} images, Open gallery`}``.

### High

**PERF-02 · Layout shift from the project hero figure** · Project pages · High · S · Defect
- *Evidence:* throttled mobile runs measured CLS **0.116** on TheaterView (over the 0.1 "good" threshold), 0.084 on NetSwitch and 0.080 on Launch Console. Layout-shift sources were `IMG` and `DIV._content` at about 1.4 s, when the hero image decodes. `.image img` uses `width:auto; height:auto; max-height:680px` (`ProjectShell.module.css:51-58`), so the box isn't reserved before load even though `width`/`height` attributes are present.
- *Fix (re-measure after applying):* reserve the box from the data you already have.
  ```tsx
  // ProjectImage.tsx
  <img … style={{ aspectRatio: `${source.width} / ${source.height}` }} />
  ```
  ```css
  .image img { width: 100%; height: auto; max-height: 680px; object-fit: contain; }
  ```

**PERF-01 · 4.7 MB social card, shared by every page** · All · High · S · Defect
- *Evidence:* `public/social-card.png` is 4,705,893 bytes at 2400 × 1260 RGBA, referenced by every page (`meta.ts:28`, all `*.html`).
- *Why it matters:* Slack, LinkedIn, WhatsApp and iMessage unfurlers skip or time out on images this large, so shared links show no preview. Every page also previews identically.
- *Fix:* 1200 × 630 JPEG or PNG under ~300 KB. Later, generate per-page cards (see section 6).

### Medium

**SYS-01 · The token layer covers colour only** · All · Medium · M · Defect
- *Evidence:* see the inventory in section 3: 27 font sizes, 37 spacing values (with near-duplicates such as 0.6/0.65 and 1.7/1.75 rem), 16 radius variants, 9 durations and 10 hardcoded breakpoints. `ProjectPreview.module.css:72-75` and `:145` hardcode light and dark media backgrounds with a `:global(.dark)` override. Those colours don't take part in the `@property` theme fade (`theme-transition.css`), so the media panels snap while everything else fades.
- *Why it matters:* the visual inconsistencies in CMP-01 and VIS-01 to VIS-03 come from this. Each new component picks its own nearby value.
- *Fix:* add a small scale and migrate per file:
  ```css
  :root {
    --text-xs: 0.8125rem; --text-sm: 0.875rem; --text-md: 1rem; --text-lg: 1.125rem; --text-xl: 1.4rem;
    --space-1: 0.25rem; --space-2: 0.5rem; --space-3: 0.75rem; --space-4: 1rem; --space-6: 1.5rem; --space-8: 2rem; --space-12: 3rem;
    --radius-sm: 6px; --radius-media: 12px; --radius-pill: 999px;
    --duration-fast: 180ms; --duration-medium: 320ms; --ease-standard: ease;
    --color-media-feature: #dfe5df; --color-focus: var(--color-accent); --measure: 68ch;
  }
  :root.dark { --color-media-feature: #202822; }
  ```
  For breakpoints, CSS custom properties can't be used inside `@media`. Either standardise on 700px with a comment in `tokens.css`, or export `const MOBILE_MAX = 700` and build the `matchMedia` query in `Header.tsx:44` from it, so CSS and JS stay in sync.

**CMP-01 · The same concept is styled differently** · All · Medium · S · Defect
- The ↗ icon (lucide `ArrowUpRight`, which conventionally means "external") is used on internal links: "Get in touch" (`Hero.tsx:32-35`) and every "View {project}" (`ProjectPreview.tsx:43-46`). The same icon marks genuinely external links. Use `ArrowRight` for internal links and keep `ArrowUpRight` for external ones.
- Link hover: `.text-link` underlines (`layout.css:16`), `.next a` turns accent (`ProjectShell.module.css:122`), nav and footer go muted → text (`Header.module.css:71`, `Footer.module.css:10`). Pick one rule per link family.
- Peer actions use different weights: LinkedIn is a filled `.action-link`, GitHub a `.text-link` (`App.tsx:127-144`). The hero primary CTA is a third style (the beUI expanding-arrow pill).
- Tags: 12 px with 1 rem gaps on cards (`ProjectPreview.module.css:48-57`), 13 px with 1.5 rem gaps on detail pages (`ProjectShell.module.css:27-35`).

**CMP-02 · Underlined text that isn't a link** · Home · Medium · S · Defect
- *Evidence:* `BrandCarousel.tsx:26` wraps "products" in `<u>`. In a UI where links are identified by colour and underline-on-hover, a static underline reads as a link that doesn't work.
- *Fix:* drop the `<u>`, or use weight or colour emphasis instead.

**A11Y-04 · New-tab links don't announce it** · Home, Launch Console · Medium · S · Defect
- *Evidence:* LinkedIn, GitHub (`App.tsx:127-144`) and "Open full page" (`LaunchConsolePage.tsx:63-71`) use `target="_blank"` with only an `aria-hidden` icon.
- *Fix:* add `<span className="sr-only"> (opens in a new tab)</span>`, ideally inside the link component from section 6.

**A11Y-05 · Small text-link targets** · All · Medium · S · Defect
- *Evidence:* measured heights: "Get in touch" 25 px, "View Launch Console" 25 px, "Back to projects" / "All projects" / "Next: …" 23 px, footer "Back to top ↑" **21 px**. They pass WCAG 2.5.8 (24 px) only through the spacing exception, and are well under the 44 px touch guideline.
- *Fix:*
  ```css
  .text-link, .next a, footer a { padding-block: 0.6rem; margin-block: -0.6rem; } /* bigger hit area, same visual rhythm */
  ```

**PERF-03 · 135 KB gz shared runtime on every page, client-only render** · All · Medium · M–L · Defect
- *Evidence:* `mountPage-*.js` is 413 KB raw / 135.5 KB gz and is preloaded on every entry. It contains react-dom, `motion`, Vercel Analytics and Speed Insights. Home adds `main-*.js` at 77 KB / 28 KB gz (Radix Tooltip, carousel). Nothing paints until JS runs: FCP 1.24–1.58 s on the local throttled preview. Text-only pages like Tabula need very little of this.
- *Options and tradeoffs:* (a) **M:** Motion's `LazyMotion` + `m` components with `domAnimation` (≈30–40 KB gz less where layout animations aren't used). (b) **L:** prerender each entry to static HTML at build time with `react-dom/server` (no new dependency) and hydrate. This gives instant first paint and real HTML for crawlers and unfurlers, but render code must not touch `window`, `matchMedia` or `localStorage`.

**PERF-04 · No responsive images** · All · Medium · M · Defect
- *Evidence:* pixel covers are 1448 px wide (41–123 KB) but render at 295 px on mobile and ~552 px on desktop. Screenshots are 2840–3004 px (130–215 KB each) shown at ≤ 760 px. There's no `srcset` or `sizes` anywhere (`ProjectImage.tsx`).
- *Fix:* generate 800w and 1600w WebP variants with a script next to `scripts/generate-favicons.mjs` (`sharp` would be a new dev-only dependency, which is acceptable for a build step), then:
  ```tsx
  <img src={src} srcSet={`${base}-800.webp 800w, ${base}-1600.webp 1600w`} sizes="(max-width: 700px) 88vw, 560px" … />
  ```

**PERF-05 · Demo videos have no poster** · DockSense, TheaterView · Medium · S · Defect
- *Evidence:* `<video … preload="metadata">` with no `poster` (`DockSensePage.tsx:16`, `TheaterViewPage.tsx:18`). Chromium shows an arbitrary mid-transition frame (`m-docksense-fold.png`). iOS Safari may show an empty box (not verified on a device). The files are 4.6 MB and **10.5 MB**.
- *Fix:* `poster="/projects/docksense/demo-poster.webp"` (the pattern `docs/archive/2026-10-redesign-plan.md` used for the old cleanup video), and re-encode TheaterView (H.264 CRF ~28 at 1280 px wide should land near 2–3 MB).

**IA-01 · No custom 404** · Site · Medium · S · Defect
- *Evidence:* there's no `404.html` in the repo or the build. In dev, `/does-not-exist.html` returns 200 with the home page. On Vercel a static build without `404.html` serves the platform's generic page, with no navigation back into the site (not verified on the hosted site).
- *Fix:* add a `404.html` entry (a 9th input in `vite.config.ts`) using `Header`/`Footer`, one sentence, and links to Projects and Home.

**RESP-01 · No mobile content priority** · Home · Medium · S · Opinion
- *Evidence:* at 375 × 812, `#showcase` starts at 3,244 px and Contact at 4,601 px, out of 5,084 px (`_-375.png`). The mobile layout is a well-designed single column, but it keeps the desktop order, so the most interactive content is three-plus screens down. `docs/archive/2026-10-redesign-plan.md` records this order as deliberate.
- *Fix options:* reorder sections on mobile only (DOM order matters for screen readers, so changing the actual order is better than CSS `order`), or add a compact "jump to projects" row under the hero CTAs. Either way, keep the existing anchor IDs.

**VIS-01 · Inverted heading hierarchy** · Home · Medium · S · Opinion
- *Evidence:* "Selected projects" is an h2 overridden to 1.0625 rem (17 px) (`Home.module.css:41-44`). "A little about me." and the other h2s are 29–44 px (`base.css:46-48`), and "Let's connect." is up to 64 px.
- *Fix:* use the standard h2 size. If the quiet label is intentional, render it as an eyebrow above a full-size h2.

**VIS-02 · Overlong lines** · NetSwitch, DockSense · Medium · S · Defect
- *Evidence:* the NetSwitch demo explanation is 832 px at 16 px, about 104 characters (`NetSwitchDemo.module.css:28`, `max-width:52rem`). The `.note` runs ~128 characters at 12 px (`:29`). Shared project prose reaches ~87 characters at 1280 px.
- *Fix:* `max-width: var(--measure)` (68ch) on `.prose`, `.explanation` and `.note`.

**VIS-03 · 12 px text** · All · Medium · S · Opinion
- *Evidence:* card tags (`ProjectPreview.module.css:55`, 0.75 rem), the demo `.note`s, the gallery "2 images / Open gallery" meta and the footer (12.8 px) are all 12–12.8 px in muted grey. Contrast passes AA, but the text is hard to read on phones.
- *Fix:* set a minimum of `var(--text-xs)` (13 px).

**SEO-01 · Duplicate Twitter meta and two sources of truth** · All · Medium · S · Defect
- *Evidence:* the static HTML uses `property="twitter:*"` (`index.html:36-50`, and the same in every entry), while `applyMeta` adds `name="twitter:*"` at runtime (`utils/meta.ts:58-72`), so the hydrated DOM has both. Crawlers read only the static HTML, so the runtime copy can't help them, and keeping `META` and 8 HTML heads in sync by hand will drift.
- *Fix:* switch the static tags to `name="twitter:…"` and drop the runtime OG/Twitter writes, or generate each entry's `<head>` from `META` at build time.

### Low / Polish

- **A11Y-06 (Defect):** the carousel counter `<span aria-live="polite">` (`ProjectCarousel.tsx:96`) is updated by a scroll listener, so it may announce "1 of 6… 2 of 6…" repeatedly while swiping (not verified with a screen reader). Update it only on settle (`scrollend`, or a debounce) or after button and key actions.
- **A11Y-07 (Defect):** `aria-roledescription="carousel"` on the logo-strip `<section>` (`BrandCarousel.tsx:24`). Per the ARIA APG, that role description promises slide controls the strip doesn't have. Remove it.
- **INT-01 (Defect):** no `:active` or pressed state on `.text-link`, `.action-link`, nav links or card links; only the Arc buttons have one (`button.module.css:29-31`). Add, for example, `.action-link:active { transform: translateY(1px); }`.
- **MOT-01 (Opinion, keep with care):** in full-motion mode the home h2s stay at opacity 0 until they cross the trigger line (`in-view-title.tsx`: 250 ms lead-in plus 650 ms fade). The bottom-of-page fallback and anchor handling from `docs/archive/2026-10-redesign-plan.md` work, and nothing stayed hidden after scrolling. Fast scrollers still see blank heading slots briefly. If you tune it, cut the 250 ms lead-in first.
- **CODE-01 (Defect):** `!important` is used to beat vendored styles: `Header.module.css:75,94` (`.menu` display) and `ProjectCarousel.module.css:6` (`.arrow` padding). Prefer a `className`-driven variant on the Arc `Button`, or a `:where()`-scoped base in the vendored CSS, so overrides win on order rather than force.
- **CODE-02 (Opinion):** dark-mode detection is written twice, in `public/theme-init.js` and `hooks/useTheme.ts:11-16`. `ProjectImage.tsx:5-12` creates a new `MutationObserver` for every image subscriber. Share one module-level store (a single observer, notifying a set of listeners), and add a unit test that both theme paths agree (`tests/theme-init.test.mjs` already covers the init script).
- **PERF-06 (Defect):** `public/.DS_Store`, `public/assets/.DS_Store` and `public/interactive/.DS_Store` are copied into the build and deployed. Delete them and add `.DS_Store` to `.gitignore`.
- **PERF-07 (Opinion):** three Inter weights (≈72 KB woff2) load late through CSS `@import`, which causes a small text shift on home (CLS 0.003). Preload only the 400 weight: `<link rel="preload" as="font" type="font/woff2" href="…inter-latin-400-normal.woff2" crossorigin>`.
- **VIS-04 (Opinion):** the hero CTA's dotted icon tile (`expanding-arrow-link`) reads as a loading indicator at rest (`m-fold-light.png`).
- **VIS-05 (Opinion):** the sticky header is 100 px tall (80 px on mobile, `Header.module.css:11,92`). At 200% zoom it takes 18% of a 450 px viewport. 64–72 px on mobile would still fit the 44 px targets.

## 5. Quick wins (High or above, effort S)

- [ ] **A11Y-01** Add a pause control to the logo strip
- [ ] **A11Y-02** Add a `--color-focus` token (dark: `#f04b99`)
- [ ] **A11Y-03** Fix the gallery button `aria-label` in `ScreenshotFolder.tsx:22`
- [ ] **PERF-02** Reserve the project hero image box with `aspect-ratio`
- [ ] **PERF-01** Re-export the social card at 1200 × 630, under 300 KB

Cheap Medium items that pair well with the above: CMP-02, A11Y-04, A11Y-05, PERF-05, IA-01 and VIS-02.

## 6. Systemic recommendations

1. **Complete the token layer (SYS-01).** Add type, spacing, radius, motion, `--color-focus`, `--measure` and media-surface tokens, and document the single 700 px breakpoint. Migrate file by file; this fixes A11Y-02, VIS-02, VIS-03 and the theme-fade gap, and makes CMP-01 easy to enforce.
2. **One link component with intent.** `<SiteLink kind="internal" | "external" | "anchor" variant="text" | "button">` chooses the icon (→ vs ↗), appends the new-tab text, applies the 44 px hit area, and uses one hover/active rule. This fixes A11Y-04, A11Y-05, CMP-01 and INT-01 across hero, cards, contact and project nav.
3. **An asset pipeline script.** Next to `scripts/generate-favicons.mjs`, generate responsive WebP sizes, video posters and per-page 1200 × 630 social cards from the existing pixel covers. Fixes PERF-01, PERF-04 and PERF-05.
4. **Build-time HTML (optional, larger).** Generate each entry's `<head>` from `META`, and optionally prerender the body with `react-dom/server`. Fixes SEO-01 and most of PERF-03.
5. **Wrap vendored components instead of overriding them.** Keep Arc and beUI source untouched under `arc/` and `beui/`, and put portfolio-specific variants in thin wrappers. This removes the `!important`s (CODE-01) and keeps future upstream updates easy.

## 7. What's working well (keep it)

- **Accessibility foundations:** one `h1` per page, no skipped heading levels, `main`/`nav`/`header`/`footer` landmarks, a working skip link, a labelled carousel region with arrow/Home/End keys and focus-driven scrolling, and a mobile bottom sheet that makes the page behind it inert and returns focus on close. Don't swap these for a generic library carousel or drawer.
- **Reduced motion at three layers:** the global CSS kill switch (`base.css:58-67`), Motion's `useReducedMotion`, and the instant programmatic `scrollTo` (`ProjectCarousel.tsx:63`). Use the same pattern for anything new.
- **Theme system:** pre-paint `theme-init.js` (no flash), System/Light/Dark with persistence and cross-tab sync (`useTheme.ts` `storage` listener), a designed dark palette rather than an inversion, and an `@property`-based fade that turns off under reduced motion.
- **Layout robustness:** no horizontal scroll at 375–1920 px, at 200% zoom, or with the WCAG text-spacing override.
- **Image hygiene on the home page:** explicit `width`/`height` everywhere, `eager` + `fetchpriority="high"` on the first preview, `lazy` below the fold, lazy iframes, and home CLS 0.
- **Decorative duplicates are hidden correctly:** the duplicated marquee list is `aria-hidden`, the card image link is `tabIndex={-1}` + `aria-hidden` so each card has one tab stop, and tooltips only repeat accessible names (nothing essential is tooltip-only).
- **The project model and shell are typed and shared** (`types.ts`, `ProjectShell`), vendored components have provenance READMEs, and the browser suite already covers routes, themes, menu, carousel and anchors.
- **Per-page titles, descriptions, canonicals, sitemap and robots** all exist and differ per page.

## 8. Suggested regression tests (`tests/browser/`)

```ts
// accessibility.spec.ts — widen the existing scan
.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
// and add a run with reducedMotion: "no-preference" after scrolling to the bottom,
// so in-view headings and animated states are scanned too.
```

```ts
// focus-contrast.spec.ts (A11Y-02): the indicator reaches 3:1 against the nearest opaque background
for (const theme of ["light", "dark"]) test(`focus ring contrast ${theme}`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: theme });
  for (const [route, name] of [["/#contact", /LinkedIn/], ["/netswitch.html", /Home/]]) {
    await page.goto(route);
    await page.getByRole(name.source === "Home" ? "radio" : "link", { name }).focus();
    const ratio = await page.evaluate(() => {/* outline-color vs closest non-transparent ancestor background → WCAG ratio */});
    expect(ratio).toBeGreaterThanOrEqual(3);
  }
});
```

```ts
// brand-strip.spec.ts (A11Y-01): a pause control exists and works on touch
test.use({ hasTouch: true, isMobile: true, reducedMotion: "no-preference" });
await page.getByRole("button", { name: /pause logo animation/i }).tap();
expect(await page.locator("[data-paused]").count()).toBe(1);
```

```ts
// label-in-name.spec.ts (A11Y-03): visible text is contained in the accessible name
for (const btn of await page.locator("main button").all()) {
  const visible = (await btn.innerText()).replace(/\s+/g, " ").trim().toLowerCase();
  const name = (await btn.getAttribute("aria-label"))?.toLowerCase();
  if (name && visible) expect(name).toContain(visible.split(" ").slice(0, 2).join(" "));
}
```

```ts
// cls.spec.ts (PERF-02): project heroes don't shift under a slow network
// CDP Network.emulateNetworkConditions (150 ms RTT, 1.6 Mbps) + PerformanceObserver("layout-shift");
// expect CLS < 0.05 on every project route at 390 px.
```

```ts
// target-size.spec.ts (A11Y-05): every visible link/button in main/footer is at least 24×24 CSS px
const small = await page.$$eval("main a, main button, footer a", els =>
  els.filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.width < 24 || r.height < 24); }).length);
expect(small).toBe(0);
```

```ts
// new-tab.spec.ts (A11Y-04)
for (const link of await page.locator('a[target="_blank"]').all())
  await expect(link).toHaveAccessibleName(/new tab/i);
```

```ts
// link-icons.spec.ts (CMP-01): the external-link glyph only on links that leave the site
const misuse = await page.$$eval("a", as => as.filter(a => a.querySelector(".lucide-arrow-up-right") && a.host === location.host).length);
expect(misuse).toBe(0);
```

```ts
// not-found.spec.ts (IA-01): run against `vite preview`
const res = await page.goto("/nope.html"); expect(res?.status()).toBe(404);
await expect(page.getByRole("link", { name: /projects/i })).toBeVisible();
```

```js
// tests/assets.test.mjs (node --test): PERF-01, PERF-06, SYS-01 guard
assert.ok(statSync("public/social-card.png").size < 300_000);
assert.equal(readdirSync("public", { recursive: true }).filter(f => f.endsWith(".DS_Store")).length, 0);
// Fail on new hex colours in component CSS outside tokens.css (allow-list the vendored Arc/beUI files):
const offenders = cssFiles.filter(f => !allow.has(f) && /#[0-9a-f]{3,6}\b/i.test(readFileSync(f, "utf8")));
assert.deepEqual(offenders, []);
```

---

## Appendix A: content notes (out of scope, recorded for later)

Short notes from the first pass. Not prioritised, because pitch and content are outside this audit.

- The hero, About and meta description position you as an Aircraft Systems Engineering undergraduate, while all 7 projects are software. Consider one line on what you're looking for.
- Contact offers only LinkedIn and GitHub; there's no email address or résumé link.
- The featured project (Launch Console) is described on its own page as fake data and "best viewed on desktop". NetSwitch and DockSense have stronger demos.
- The brand logo strip ("An avid user of products made by…") may read as clients or employers.
- Case studies have no role, year, status, source/download link or outcome, and their structure and length vary (Tabula ~2,200 px vs NetSwitch ~5,700 px).
- Copy fixes: mixed UK/US spelling (`skills.ts:7` "modeling" vs `:17` "modelling"); "Searxng" → SearXNG and "OpenWebUI" → Open WebUI (`hobbies.ts:12`); hobby descriptions lack full stops; stale Launch Console copy about a "landing page" and site-wide theme (`LaunchConsolePage.tsx:13-17`).

## Appendix B: reproducing the evidence

The one-off audit scripts were temporary and have been deleted. Their checks now live in the repository's own tests:

- `npm test`: social-card and video sizes, metadata completeness, the token guards (no hardcoded colours, off-scale sizes or `!important`), and pre-paint/hook theme agreement.
- `npm run test:browser`: axe (WCAG 2.2 AA plus best practice), focus-ring contrast, 44 px touch targets, line length, the 13 px minimum, image CLS with delayed images, responsive-image selection, the 404 page, new-tab announcements, the logo-strip pause, carousel announcements, and the lazy-loaded Motion fallback, in Chromium and WebKit.
