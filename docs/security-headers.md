# Security headers

All response headers are set in `vercel.json`, the only place they are configured; Vercel ignores Netlify-style `_headers` files. `tests/vercel-config.test.mjs` checks the rules below. Verify them on a deployment with the `curl -I` checks in the README, since `vite preview` doesn't apply `vercel.json`.

## Every response (`/(.*)`)

| Header | Value | Why |
| --- | --- | --- |
| `X-Frame-Options` | `SAMEORIGIN` | Only this site can frame its pages (clickjacking). `frame-ancestors 'self'` in the CSP is the modern equivalent |
| `X-Content-Type-Options` | `nosniff` | Browsers trust the declared content type instead of sniffing |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Other sites see only the origin, and nothing over a downgrade |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | The site uses none of these features |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | HTTPS only, for two years, including subdomains |
| `Content-Security-Policy` | see below | Limits where content can load from |

`X-XSS-Protection` is deliberately not set: browsers have removed the filter it controlled, and OWASP advises against it. `interest-cohort` was dropped from Permissions-Policy because browsers no longer recognise it (LEGACY-03 in `docs/code-audit.md`).

### Content-Security-Policy

| Directive | Value | Notes |
| --- | --- | --- |
| `default-src` | `'self'` | Same origin unless a directive below says otherwise |
| `script-src` | `'self'` | No inline scripts; the pre-paint theme script is the file `/theme-init.js` |
| `style-src` | `'self' 'unsafe-inline'` | A report-only run without `'unsafe-inline'` found no violations (see "Not verified" under Implementation status in `docs/code-audit.md`); it is kept until that is confirmed on a deployment |
| `img-src` | `'self'` | All images, including the Launch Console demo's, are same-origin files |
| `font-src` | `'self'` | Inter is bundled from `@fontsource/inter` |
| `connect-src` | `'self'` | Vercel Analytics and Speed Insights post to `/_vercel/*` on the same origin |
| `frame-src` | `'self'` | The embedded Launch Console demo |
| `base-uri`, `form-action` | `'self'` | |
| `frame-ancestors` | `'self'` | |

If you add an external image, font or API, widen the matching directive.

## Hashed build files (`/assets/(.*)`)

`Cache-Control: public, max-age=31536000, immutable`. Vite content-hashes everything it writes to `/assets/`, so these files are cached for a year instead of revalidated on every view (PERF-12). Nothing unhashed may live there: `public/assets/` must not exist, and a test checks that.
