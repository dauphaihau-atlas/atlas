# Atlas Agent Index

Start here, then open the nearest guide for the area you are changing.

This repository is the single Atlas repository: the Next.js web app, the
build-time data generator, shared domain documentation, and agent harness live
here together.

## Navigation

- `AGENTS.md` - repository routing and web app guidance (this file)
- `agent-skills/` - focused agent guidance for the web app
- `tools/data/` - deterministic build-time data generator
- `docs/` - implementation, architecture, operations, ADRs, and agent workflow docs

For known domain areas, prefer `./tools/agent/repo-map <topic>` before broad
repository search. Topics cover the app surfaces: `map`, `place`, `places`,
`journey`, `bible-reference`, `provenance`, and `search`.

Use `./scripts/verify` from the repository root for the default verification
path, or pass a focused target:

```text
all  data  web  app  e2e  generate  export
```

## Domain docs

- `CONTEXT-MAP.md` - domain contexts and their directional relationships
- `docs/domain/<context>/CONTEXT.md` - glossary, scope, and relationships per context
- `docs/adr/` - architectural decisions
- `docs/architecture/harness-engineering.md` - how this repository guides agents
- `docs/operations/local-setup.md` - running the web app locally

## Agent skills

### Issue tracker

Issues and specs are tracked in GitHub Issues for `dauphaihau-atlas/atlas`. See `docs/agents/issue-tracker.md`.

### Domain docs

This repo uses a multi-context domain-doc layout: root `CONTEXT-MAP.md`,
context-specific `CONTEXT.md` files under `docs/domain/`, and root
`docs/adr/`. See `docs/agents/domain.md`.

### Evidence

After a change verifies, capture the proof its change class requires and
publish it to the pull request comment. See `docs/agents/evidence.md`.

### Pull requests

PR bodies follow `.github/pull_request_template.md`: Summary, Evidence, Merge
Danger. The `pr` skill owns that shape; `docs/agents/evidence.md` owns what
counts as evidence.

## Web Agent Notes

Follow the focused rules in [`agent-skills/`](./agent-skills/).

Current rules:
- [`agent-skills/src-structure.md`](./agent-skills/src-structure.md): place source files under `app/`, `domains/`, `features/`, and `shared/` ownership.
- [`agent-skills/co-located-files.md`](./agent-skills/co-located-files.md): keep page-specific files under `app/` route-local folders.

## Architecture

This repository builds a statically exported Next.js app. There is no API
client and no runtime backend.

- `.` - atlas application; `output: 'export'`, English at `src/app/(en)` and Vietnamese under `src/app/(vi)/vi`.
- `src/shared` - UI kit, providers, utilities, and test harness.
- `tools/data` - build-time data generator.

Static export means no proxy/middleware. English is the unprefixed default at
`/`; Vietnamese lives at `/vi/`. `public/_redirects` only redirects legacy `/en`
URLs on the host.

## Data

Editorial data is versioned source code; generated artifacts are not committed.

- Source: `tools/data/src/sources/*.ts`, validated by Zod in `src/schema.ts`.
- Generate: `bun run generate:data`, writes gitignored `public/data/` with
  `manifest.json` and one GeoJSON file per locale.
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

- `src/features/explore/map/` owns MapLibre: client-only via a dynamic
  `ssr: false` wrapper, gold place markers, selected marker, fly-to.
- The map always loads the bundled `/styles/map.json`; there is no style URL
  environment override.
- MapLibre's worker is copied to `public/maplibre/` by
  `scripts/copy-maplibre-worker.mjs` on `predev`/`prebuild`; keep that
  script and `setWorkerUrl` in place for Turbopack.

## Verification and evidence

From the repository root, `./scripts/verify` runs the workspace checks;
`bun run check` runs typecheck, lint, and unit tests; `bun run test:data` runs
generator tests. Focused scripts include `typecheck`, `test`, `test:e2e`,
`generate:data`, and `build`.

After a change verifies, capture the evidence its class requires: a screenshot
pair for UI, generator summary and version for `tools/data`, none for docs.
