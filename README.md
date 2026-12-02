# Elora Web

Bun + Turborepo monorepo for the Elora web clients. Both apps are Next.js
**static exports** (`output: 'export'`) with build-time data; there is no web
backend in this repository.

## Workspaces

| Workspace | Package | Port (dev) | Purpose |
| --- | --- | --- | --- |
| `apps/app` | `elora-web-app` | 5102 | Atlas application (`app.elora.hau.sarl`) |
| `apps/landing` | — | — | Reserved empty workspace; no app yet |
| `packages/data` | `@elora/data` | — | Deterministic data pipeline (manifest + GeoJSON) |
| `packages/shared` | `@elora/shared` | — | Shared UI primitives and utilities |

## Data pipeline

`packages/data` generates the atlas data into `apps/app/public/data`:

```bash
bun run generate:data   # writes public/data/{manifest.json,places/{vi,en}.json}
bun run check:data      # validates the generated output
```

The output directory is gitignored. `apps/app` runs `prepare:assets`
(`copy:worker` + `generate:data`) automatically before `dev` and `build`, so the
generated JSON and the vendored MapLibre worker are always fresh.

At runtime the atlas loads `/data/manifest.json`, reads the localized dataset
path from `datasets.places.locales[locale]`, and fetches that GeoJSON file with
the manifest version as a cache-busting query. Data is cached per locale in the
browser; there is no API client in the web apps.

### Static hosting

The app exports to `out/` with `trailingSlash: true`. English is the default
and lives at `/index.html`; Vietnamese lives at `/vi/index.html`.
`public/_redirects` sends legacy `/en` URLs to the unprefixed root on hosts that
honor Netlify-style redirect files.

There is no middleware in a static export; `next dev` serves English at `/` and
Vietnamese at `/vi/` directly. The redirect only applies on the static host.

### Cloudflare Workers

`wrangler.jsonc` deploys the export as Workers static assets:

```jsonc
"assets": {
  "directory": "./apps/app/out",
  "not_found_handling": "404-page",
  "html_handling": "auto-trailing-slash"
}
```

- `404-page` serves the exported `404.html` with status 404 for unmatched URLs;
  Cloudflare's default is an empty 404. The page is one static document built
  from `src/app/global-not-found.tsx`, so it picks the English or Vietnamese
  copy on the client from the request path and sets `<html lang>` after
  hydration.
- The development-only design gallery is redirected to `/` with a 301 in
  production (`public/_redirects`) and still works under `next dev`.
  `public/_headers` adds `X-Robots-Tag: noindex` for `/design` as defense in
  depth.
- Rename `name` if the Worker already exists in the dashboard.
- `public/_redirects` also maps legacy `/en` URLs to the unprefixed trailing
  slash target (`/en/* → /:splat/`), avoiding an extra trailing-slash redirect,
  and `public/_headers` sets the cache policy; both are copied into `out/` and
  applied by Workers.
- Build with `bun run build`; deploy with `bun run deploy:cf` or
  `bunx wrangler deploy` from `apps/web`.

## Languages

The atlas app is localized with [`next-intl`](https://next-intl.dev/). English
is the default and unprefixed (`/`, `/?place=jerusalem`); Vietnamese is prefixed
(`/vi/`, `/vi/?place=jerusalem`).

- Routing config: `apps/app/src/i18n/routing.ts`, request config: `apps/app/src/i18n/request.ts`.
- UI copy lives in `apps/app/messages/{vi,en}.json`.
- Navigation and links go through `src/i18n/navigation.ts`, which keeps the active locale prefix.
- Page metadata sets `alternates.languages` (`hreflang`) through `src/i18n/metadata.ts`.

## Commands

```bash
bun install

bun run generate:data    # regenerate atlas data
bun run check:data       # validate generated atlas data

bun run dev              # app on 5102

bun run check            # typecheck + lint + unit tests
bun run typecheck        # every workspace
bun run test             # vitest
bun run build            # static export for the app (out/)

bun run test:e2e         # Playwright smoke suite for apps/app
```

The `apps/app` build writes `apps/app/out`. Serve that directory with any static
file server.

## Configuration

`NEXT_PUBLIC_MAP_STYLE_URL` selects the MapLibre style used by the atlas map;
when empty it falls back to the public MapLibre demo style. `NEXT_PUBLIC_APP_HOST`
is unused until a second app exists.

## Layout

```text
apps/app/src/
  app/(en)/            # English atlas at /, dev-only design gallery, not-found
  app/(vi)/vi/         # Vietnamese atlas at /vi/
  domains/places/      # place types, GeoJSON guard, generated-data hook
  features/atlas/map/  # MapLibre canvas, layers, and selection behavior
  features/atlas/shell/ # header, place panel, not-found
  shared/              # app-only hooks and UI primitives

packages/data/src/     # deterministic manifest + GeoJSON generation and validation

packages/shared/src/
  components/ # shared UI kit and providers
  lib/        # utilities
  test/       # vitest + msw harness
```

Architecture rules live in [`AGENTS.md`](./AGENTS.md) and
[`agent-skills/`](./agent-skills/).
