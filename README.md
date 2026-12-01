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

Both apps export to `out/` with `trailingSlash: true`, so pages live at
`/vi/index.html` and `/en/index.html`. Each app ships `public/_redirects` with
`/ /vi 302`, which static hosts such as Netlify and Cloudflare Pages honor.

There is no middleware in a static export, so a local `next dev` server does
**not** redirect `/` to `/[locale]`; use `/vi` or `/en` directly. The
`_redirects` rule only applies on the static host.

## Languages

The atlas app is localized with [`next-intl`](https://next-intl.dev/). Locales
are `vi` (default) and `en`, always prefixed in the URL: `/vi`, `/en`,
`/vi?place=jerusalem`.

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
  app/[locale]/        # atlas route (single page), dev-only design gallery, not-found
  domains/places/      # place types, GeoJSON guard, generated-data hook
  features/atlas/map/  # MapLibre canvas, layers, and selection behavior
  shared/              # app-only hooks and UI primitives

packages/data/src/     # deterministic manifest + GeoJSON generation and validation

packages/shared/src/
  components/ # shared UI kit and providers
  lib/        # utilities
  test/       # vitest + msw harness
```

Architecture rules live in [`AGENTS.md`](./AGENTS.md) and
[`agent-skills/`](./agent-skills/).
