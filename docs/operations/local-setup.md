# Web Local Setup

Use this guide to run the Atlas web app on a local machine. Everything runs
with Bun: the app builds the static site and generates its own data artifacts.

## Prerequisites

- Git
- Bun `1.4.x`

No database, cache, container runtime, or application server is needed.

## Clone

```bash
git clone --branch production https://github.com/dauphaihau-atlas/atlas.git
cd web
```

## Install

```bash
bun install --frozen-lockfile
```

## Generate The Data Artifacts

The atlas data is produced ahead of the build by the deterministic generator in
`tools/data`.

```bash
bun run generate:data
```

The generator reads the versioned source files, validates them with Zod, and
writes:

```text
public/data/manifest.json
public/data/places/vi.json
public/data/places/en.json
```

The output directory is gitignored. Regenerating from the same sources produces
the same bytes; the manifest records the locales, dataset locations, licenses,
attribution, and a content version.

## Local URLs

| App | URL |
| --- | --- |
| App | `http://localhost:5102` |

The deployed equivalent is `https://atlas.hau.sarl`. It is a static export.

## Run The App

```bash
bun run dev
```

Open `http://localhost:5102`.

## Build The Static Export

```bash
bun run build
```

The export is written to `out`. Serve that directory with any static file
server; there is no runtime process to start.

English is exported at the root and Vietnamese under `/vi/`.
`public/_redirects` sends legacy `/en` URLs to `/` on hosts that read
Netlify-style redirect files. When serving the export without redirect support,
open `/` or `/vi/` directly.

## Verification

Run the app checks from the repository root:

```bash
bun run check        # typecheck, lint, and unit tests
bun run typecheck    # TypeScript
bun run test         # Vitest
bun run test:e2e     # Playwright suite
bun run check:data   # validate generated data
bun run build        # build the static export
```

## Quick Run Check

- The app loads with place markers, pan, and zoom.
- A mapped place detail shows names, coordinates, confidence, sources, and
  linked Bible references.
- Pending places open a detail panel without map data.
- Journeys render as ordered stops with a route line.
- Search returns places and journeys.
- `bun run build` completes and writes the export to `out`.

## Common Issues

- Empty atlas data: run `bun run generate:data`.
- Artifact validation failure: fix the versioned source files, then regenerate;
  `bun run check:data` reports the failing record.
- Port conflicts: stop the existing process, or change the port in the
  app-specific dev command.
- Locale redirect missing: hosts without `_redirects` support need an explicit
  `/en` to `/` rule; open `/` or `/vi/` directly while previewing.
- Map tiles missing: the app loads the bundled `/styles/map.json`; check
  network access to the OpenFreeMap tile and glyph hosts listed in that style.
