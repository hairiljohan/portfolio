# Portfolio

Hairil Johan's portfolio site: a Vite + React multi-page app deployed to Vercel as a static build.

## Commands

Run from the repository root after `npm ci`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server at http://localhost:3000 |
| `npm test` | Unit tests (`node --test`): metadata, assets, tokens, theme, bundle budgets, site structure, `vercel.json` |
| `npm run test:browser` | Playwright suite on the dev server, Chromium and WebKit (needs the Playwright browsers) |
| `npm run test:prod` | Builds, serves the build with `vite preview` and runs a smoke subset against it |
| `npm run lint` / `npm run typecheck` | ESLint; `tsc -b` over the browser (`tsconfig.app.json`) and Node (`tsconfig.node.json`) projects |
| `npm run build` | Rebuilds the Launch Console demo, then the site into `dist/` |
| `npm run build:demo` | Regenerates `public/interactive/launch-console/` from `demos/launch-console/` |
| `npm run preview` | Serves `dist/` |

Asset generators, run by hand when their inputs change:

- `node scripts/generate-responsive-images.mjs` writes width variants of project WebPs and `src/data/responsive-images.json` (needs `cwebp`).
- `node scripts/generate-social-cards.mjs` renders `public/social/<id>.jpg` link-preview cards from `src/data/projects.ts`.
- `node scripts/generate-favicons.mjs` renders the PNG favicons from `public/favicon.svg`.

## Project structure

- Root HTML files: one page each; `vite.config.ts` builds every `*.html` at the root. Each page's title, description and social preview tags live in its HTML head, the only place crawlers read them. Project heads also preload their hero image.
- `src/`: React and TypeScript source with CSS Modules.
  - `pages/`: small entry files that mount each page through `mountPage.tsx`.
  - `mountPage.tsx`: shared mounting, lazy Motion features (`motion-features.ts`) and deferred analytics (`analytics.ts`).
  - `App.tsx`: home page composition.
  - `components/`: home sections and project pages; `layout/` (header, footer, menu), `projects/` (project shell, carousel, images, galleries, video, demos), and the vendored `arc/` and `beui/` components with provenance READMEs.
  - `data/`: projects, skills, hobbies and the responsive-image manifest.
  - `hooks/`: theme selection (`useTheme`) and the rendered theme class (`useDarkClass`); the shared rule is in `theme.ts`.
  - `utils/`: input modality tracking and breakpoints.
  - `styles/`, `index.css`: global foundations and design tokens.
- `public/`: static files served as-is: project screenshots and covers, brand logos, social cards, cursors, favicons, `robots.txt`, `sitemap.xml` and the pre-paint `theme-init.js`.
  - `interactive/launch-console/`: generated demo; edit `demos/launch-console/` instead (a unit test fails if they drift).
- `demos/launch-console/`: the standalone demo's source.
- `scripts/`: demo build, asset generators and the build step that strips `.DS_Store`.
- `tests/`: unit tests (`*.test.mjs`), the shared page list (`routes.ts`) and Playwright specs (`browser/`).
- `docs/`: audits (`ux-audit.md`, `code-audit.md`), `security-headers.md`, `project-cover-artwork.md`, and `archive/` for historical records.

## Adding a project

1. Add it to `src/data/projects.ts`.
2. Create `<id>.html` (copy a project head and update the values `tests/meta.test.mjs` checks; its hero preload still points at the copied project until step 4), `src/pages/<id>.tsx` and its page component.
3. Add the URL to `public/sitemap.xml`.
4. Add its images under `public/projects/<id>/`, then run the responsive-image and social-card generators. Then point the hero preload in `<id>.html` at the new hero: copy the hero `<img>`'s `srcset` and `sizes`, keep one preload per theme only if the hero has a dark variant, and use the poster for a video hero.
5. Add `tests/browser/<id>.spec.ts`.

`npm test` fails if the HTML entry, sitemap URL, page file or social card is missing, and the shared test page list follows `projects.ts` automatically. The hero preload is checked only by `npm run test:browser` (`hero-preload.spec.ts`).

## Deploying

- Work and commit on `portfolio-redesign`. `main` is the Vercel production branch; don't commit redesign work directly to it.
- Automatic Git deployments are off for `portfolio-redesign` (`git.deploymentEnabled` in `vercel.json`; a unit test keeps it that way), so pushing this branch doesn't deploy. Request a manual preview deployment when an online preview is wanted.
- Merge into `main` only when a release is explicitly requested; the merge triggers the production deployment.
- **Merge with "Create a merge commit"**, not "Squash and merge" or "Rebase and merge", to keep the individual commits.

### After a deployment

`vite preview` doesn't apply `vercel.json`, so check headers and redirects on the deployed URL. Run all of these on a manual preview deployment before the next merge to `main`: `vercel.json` now declares the build with `framework`, `buildCommand` and `outputDirectory` instead of the legacy `builds` property (LEGACY-02), and its headers and redirects changed in the same audit.

```bash
curl -sI https://<deployment>/ | grep -iE "^HTTP|content-security-policy|permissions-policy|x-frame-options"
curl -sI https://<deployment>/nope | head -1                                   # 404, served from 404.html
curl -sI https://<deployment>/interactive/launch-console/ | head -1            # 200, the demo built by build:demo
curl -sI https://<deployment>/landingpage | grep -iE "^HTTP|^location"         # 308 → /interactive/launch-console/
curl -sI https://<deployment>/landingpage/ | grep -iE "^HTTP|^location"        # 308 → /interactive/launch-console/
curl -sI https://<deployment>/container-update-helper.html | grep -iE "^HTTP|^location"  # 308 → /tabula.html
curl -sI https://<deployment>/assets/<any built file>.js | grep -i cache-control # public, max-age=31536000, immutable
```

`docs/security-headers.md` describes each header.
