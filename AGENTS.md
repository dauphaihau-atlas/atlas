# Web Agent Notes

Follow the focused rules in [`agent-skills/`](./agent-skills/).

Current rules:
- [`agent-skills/src-structure.md`](./agent-skills/src-structure.md): place source files under `app/`, `domains/`, `features/`, and `shared/` ownership.
- [`agent-skills/co-located-files.md`](./agent-skills/co-located-files.md): keep page-specific files under `app/` route-local folders.

## Architecture

This monorepo builds two statically exported Next.js apps. There is no API client
and no runtime backend.

- `apps/app` - atlas application; `output: 'export'`, English at `src/app/(en)` and Vietnamese under `src/app/(vi)/vi`.
- `apps/landing` - reserved empty workspace; no app exists yet. Do not add code here without an explicit request.
- `packages/shared` - UI kit, providers, utilities, and test harness.
- `packages/data` - build-time data pipeline (`@elora/data`).

Static export means no proxy/middleware. English is the unprefixed default at
`/`; Vietnamese lives at `/vi/`. `public/_redirects` only redirects legacy `/en`
URLs on the host.

## Data

Editorial data is versioned source code; generated artifacts are not committed.

- Source: `packages/data/src/sources/*.ts`, validated by Zod in `src/schema.ts`.
- Generate: `bun run generate:data` (from `apps/web`), writes gitignored
  `apps/app/public/data/` with `manifest.json` and one GeoJSON file per locale.
- The app reads `manifest.json` first and fetches the versioned dataset path;
  never hardcode a JSON path or fetch an API.
- The output is deterministic: same source, same bytes and version. Do not edit
  generated files by hand.

## Routing and languages

- Locales are `en` (default, unprefixed) and `vi` (`/vi/...`).
- Routing config `src/i18n/routing.ts`, request config `src/i18n/request.ts`,
  navigation wrappers `src/i18n/navigation.ts`, metadata/`hreflang` helper
  `src/i18n/metadata.ts`.
- All user-facing chrome text lives in `messages/{vi,en}.json`. Biblical content
  arrives localized from the generated datasets, never from catalogs.
- The unprefixed `/` detects the browser language client-side and sends `vi`
  browsers to `/vi/`; English is the fallback. An explicit switcher choice is
  stored in the `NEXT_LOCALE` cookie and wins. See ADR 0015. There is no
  server-side locale negotiation in a static export.

## Map

- `src/features/atlas/map/` owns MapLibre: client-only via a dynamic
  `ssr: false` wrapper, gold place markers, selected marker, fly-to.
- The map always loads the bundled `/styles/atlas.json`; there is no style URL
  environment override.
- MapLibre's worker is copied to `public/maplibre/` by
  `apps/app/scripts/copy-maplibre-worker.mjs` on `predev`/`prebuild`; keep that
  script and `setWorkerUrl` in place for Turbopack.

## Verification and evidence

From the repository root: `./scripts/verify` runs `data` and `web`; focused
targets include `app`, `shared`, `e2e`, `export`, `generate`.
`packages/data` tests use `bun test`; the web monorepo uses Vitest.

After a change verifies, capture the evidence its class requires (see
`docs/agents/evidence.md`): a screenshot pair for UI, generator summary and
version for `packages/data`, none for docs.
