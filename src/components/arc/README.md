# Arc UI controls

Source-installed from Arc UI's public registry on 20 October 2026:

- Button: https://uiarc.dev/r/button.json
- Segmented control: https://uiarc.dev/r/segmented-control.json
- Motion tokens: https://uiarc.dev/r/arc-motion-tokens.json

The component TypeScript and CSS Modules retain the upstream implementations.
The shared motion-token export lives in `lib/motion-tokens.ts` to match their
relative imports.

`foundation.css` is a scoped integration layer mapping the tokens these controls
use to the portfolio's custom CSS theme. It replaces the full Arc foundation's
global resets and unrelated palettes. Both components use the shared `motion`
dependency and their upstream reduced-motion behavior.

Usage: the header wraps these controls in `.arc-controls`. The button controls
mobile navigation; the segmented control selects System, Light, or Dark through
the existing persisted theme hook. Navigation links remain anchors.

## Mobile menu icon — 21 October 2026

Icon Morph was added from https://uiarc.dev/r/icon-morph.json after source inspection.
Only `MenuIcon` is imported; it animates the hamburger into a close icon and
respects reduced motion. The mobile panel now uses beUI Bottom Sheet. The former
Arc Drawer source and its Radix Dialog dependency have been removed.

## Section titles and tooltips — 22 October 2026

- In-view Title: https://uiarc.dev/r/in-view-title.json
- Tooltip: https://uiarc.dev/r/tooltip.json

Complete registry sources were inspected and copied. Homepage section headings use the
once-only blur reveal, retaining their h2 semantics and anchor IDs. Project detail
pages use plain h2 headings without reveal animation.
The wrapper uses portfolio colors and aligns to the start of grid sections so
the observer measures the heading rather than the adjacent text column.

Carousel arrow buttons use the Radix-backed Tooltip, including hover/focus
activation and Escape dismissal. Portal styles map Arc tokens locally to the
portfolio palette. Both components retain upstream reduced-motion behavior.
The existing native scroll-snap carousel remains in place; arrow stepping now
reads the current scroll position to avoid stale state during rapid keypresses.

Title timing adjustment — 23 October 2026: the observer excludes the bottom
third of the viewport height and requires 80% of the heading wrapper to enter.
The inset follows window resizing and mobile orientation changes. Reveals
start their word stagger as soon as the trigger fires (the original 250ms
lead-in was removed on 1 December 2026 so fast scrollers don't see empty
heading slots); the default blur settles over 1s with a 650ms opacity fade.
Reduced-motion and late-render fallbacks remain immediate.

At the document bottom, a heading that is at least 80% visible may reveal even
if it cannot reach the normal inset trigger. This preserves the delayed fade for
short final sections such as Contact, including direct hashes and window resizing.

## Lazy-loaded Motion features

Components use Motion's slim `m` API instead of `motion` so the animation features can load in their own chunk after first paint (`src/motion-features.ts`, wired up by `<LazyMotion strict>` in `src/mountPage.tsx`). When updating from upstream, rename `motion.<tag>` to `m.<tag>` and import `m` from `motion/react`; strict mode throws if a full `motion` component slips back in.

## Specificity adaptation

The Button base rule is wrapped in `:where(.button)` (zero specificity) so portfolio class names can change its display, size or padding without `!important`.

## Local modification: lazy `animate()` (PERF-09, 2 December 2026)

`button/button.tsx` no longer imports Motion's `animate` statically. That one import pulled about 55 KB of animation code (19.9 KB gzip) into every page's shared chunk, past `LazyMotion`. `button/animate-lazy.ts` re-exports it, and the button loads it on the first label width morph or when the browser is idle, whichever comes first. When updating from upstream, keep `animate` out of the top-level import and call it through `loadAnimate()`.
