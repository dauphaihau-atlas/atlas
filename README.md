# Atlas Web

Bun + Next.js static export for the Atlas web client. The app is exported with
`output: 'export'` and build-time data; there is no web backend in this
repository.

- [Local setup](./docs/operations/local-setup.md)
- [Domain model](./CONTEXT-MAP.md)
- [ADRs](./docs/adr/)
- [Agent notes](./AGENTS.md)
- [Verification and evidence](./docs/agents/evidence.md)

## Layout

| Path | Port (dev) | Purpose |
| --- | --- | --- |
| `.` | 5102 | Atlas application (`atlas.hau.sarl`), source in `src/` |
| `tools/data` | — | Deterministic data generator (manifest + GeoJSON) |
| `src/shared` | — | UI kit, providers, tokens, and test harness |

## Data pipeline

`tools/data` generates the atlas data into `public/data`:

```bash
bun run generate:data   # writes the manifest and every dataset under public/data
bun run check:data      # validates the generated output
```

The output directory is gitignored. The app runs `prepare:assets`
(`copy:worker` + `generate:data`) automatically before `dev` and `build`, so the
generated JSON and the vendored MapLibre worker are always fresh.

At runtime the atlas loads `/data/manifest.json`, reads the localized dataset
path from `datasets.places.locales[locale]`, and fetches that GeoJSON file with
the manifest version as a cache-busting query. Data is cached per locale in the
browser; there is no API client in the web app.

The manifest is schema version 9 and reports `counts` (`places`, `mapped`,
`pending`, `lines`, `identifications`, `modernSites`, `books`, `references`,
`journeys`) plus
`referenceNumbering: { source: "osis", display: { en: "nabre", vi: "kpv" } }`.
All geography and references are adapted from the pinned OpenBible.info Bible
Geocoding Data snapshot (`tools/data/openbible.lock.json`); there are no
hand-authored place, modern-site, reference, or tradition datasets. Book names,
journey eras, and journeys are editorial; there is no traditions dataset or
artifact. OpenBible supplies English place names only; an editorial Vietnamese overlay
covers display names, with English as the fallback. The manifest carries per-dataset license and
attribution plus the pinned `sources`.
`datasets.places` is the app-facing catalog; the other entries feed the app
surfaces and validators:

| Dataset | Artifact | Shape |
| --- | --- | --- |
| `places` | `places/{vi,en}.json` | GeoJSON points, mapped places only, startup fields |
| `placeDetails` | `place-details/{vi,en}.json` | per-slug identification candidates and editorial detail |
| `pending` | `pending/{vi,en}.json` | `{slug, name, category, tier}` array |
| `modernSites` | `modern-sites/{vi,en}.json` | localized `{id, name}` modern sites |
| `lines` | `lines/{vi,en}.json` | GeoJSON `LineString` features |
| `books` | `books/{vi,en}.json` | 73 localized canonical books by order, each with a localized `abbreviation` |
| `references` | `references.json` | shared structured references |
| `journeys` | `journeys/{vi,en}.json` | GeoJSON journey routes and ordered stops |
| `facets` | `facets.json` | shared per-slug book ids, testaments and reference counts |

Each localized place dataset contains only mapped point places: a `Feature`
carries the point geometry and flat `slug`, `name`, `category`, `tier`,
`alternativeNames` and the primary `identification` (`id`, `modernSiteId`,
`status`, `confidence`, `score`). The full `identifications` candidate array,
`identificationCount`, `biblicalContext`, `keyReferenceIds`, `externalIds` and
`source` live in `place-details/{vi,en}.json`, keyed by slug, so startup does not
download detail fields. Pending places (no geometry, no identifications) and
waterway lines never appear in either dataset, so the app contract stays
point-only. `facets.json` is precomputed from references and books so the filter
panel and place list do not need the full reference set at startup.
`references.json` shows the edition numbering declared in the manifest (NABRE
for English, KPV for Vietnamese); the canonical OSIS source reference stays in
the source but is omitted from the client artifact.
Book identity is the canonical Catholic list (Letter of Jeremiah inside Baruch,
Susanna and Bel inside Daniel), and only Tobit, Judith, Wisdom, Sirach, Baruch,
1 Maccabees and 2 Maccabees are flagged deuterocanonical. OpenBible contributes
no deuterocanonical references and no editorial reference set remains, so those
are absent from `references.json`.

### Atlas v9 surfaces

The atlas loads `places`, `pending`, `lines`, `journeys`, `books` and the shared
`facets` on start, then lazily fetches `placeDetails`, `references` and
`modernSites` when a place panel opens. Every dataset is fetched through the
manifest version, so a locale switch refetches the localized files and the
browser keeps one copy per locale.

- **Search** matches mapped and pending places by localized name and imported
  alternative names, normalized for case and diacritics (`gie-ru` finds
  `Giê-ru-sa-lem`). Pending results are
  marked “Unlocated” and open the panel without a map point. With a journey
  selected it searches only that journey’s stops.
- **Place panel** opens with an editorial header: place name in serif, category
  and testament coverage, then verse-reference and Bible-book counts. Tabs are
  Overview, References and Location. References group citations into
  collapsible book cards by chapter, using the localized book name and the display
  numbering (`Matthew 2:1-12`). Location shows the modern identification above
  the coordinates, then candidates with stacked status and confidence fields.
  Journey stops also show `Stop N` and a Journey Guide with Previous/Next stop
  controls.
- **Map** draws the waterway `lines` dataset above the base style and below the
  biblical markers. The Journeys menu lists each route with its stop names and
  an `All places` reset. A selected journey draws the route with numbered stops,
  fits its bounds, hides non-stop places, and keeps the selection in `?journey=`
  and `?place=`.
- **Filters** live in `?testament=`, `?book=`, `?confidence=` and `?type=`. The
  drawer previews cross-filter counts and applies a draft; chips remove
  individual filters, and the map, place count and journey scope honor the
  applied set.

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
  "directory": "./out",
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
- Build with `bun run build`; production normally deploys through Cloudflare's
  Git integration. `bun run deploy:cf` (or `bunx wrangler deploy --config wrangler.jsonc` from the
  repository root) is the manual break-glass/rollback path for when CI is unavailable
  or a forced deployment is needed.

## Languages

The atlas app is localized with [`next-intl`](https://next-intl.dev/). English
is the default and unprefixed (`/`, `/?place=jerusalem`); Vietnamese is prefixed
(`/vi/`, `/vi/?place=jerusalem`).

- Routing config: `src/i18n/routing.ts`, request config: `src/i18n/request.ts`.
- UI copy lives in `messages/{vi,en}.json`.
- Navigation and links go through `src/i18n/navigation.ts`, which keeps the active locale prefix.
- Page metadata sets `alternates.languages` (`hreflang`) through `src/i18n/metadata.ts`.

## Typography

All fonts are self-hosted variable WOFF2 files in
`src/app/fonts/` and loaded with `next/font/local`; the app makes no
Google Fonts request at build or runtime. Literata covers serif headings
(`font-serif`) and reading (`font-reading`, 200–900), alongside Be Vietnam Pro
(`font-sans`, 100–900) and Geist Mono (`font-mono`, 100–900), which is
coordinates-only. The text families cover Vietnamese; the licenses and
upstream sources are listed in `src/app/fonts/SOURCES.md`.

## Commands

```bash
bun install

bun run generate:data    # regenerate atlas data
bun run check:data       # validate generated atlas data

bun run dev              # app on 5102

bun run check            # typecheck + lint + unit tests
bun run typecheck        # TypeScript
bun run test             # vitest
bun run build            # static export for the app (out/)

bun run test:e2e         # Playwright smoke suite
```

The build writes `out`. Serve that directory with any static
file server.

## Map style and labels

The atlas ships its own editorial MapLibre style at
`public/styles/map.json`, served as `/styles/map.json`. It is a
trimmed copy of [OpenFreeMap Liberty](https://openfreemap.org/): roads, water,
boundaries, water names and airport labels stay, while POIs, road names/shields
and modern settlement labels (towns, villages, suburbs, neighbourhoods) are
removed. Country/continent and state labels keep their low zooms; modern city
labels are capped at rank 6 and disappear by zoom 7 so they never compete with
biblical places.

The style URL is fixed to `/styles/map.json`; the app no longer reads a
style from the environment. `scripts/check-map-style.mjs` runs from
`prebuild` and fails the build if the trimmed rules or map attribution drift.

Biblical places carry an adapter-assigned `tier` (2 for high-score places with
many verses, 3 otherwise) in the generated GeoJSON. On the map, tier 1–2 labels
appear from zoom 4, tier 3 labels wait until zoom 8, collision is on, and labels
sort by tier so the most important names win. The tier is a display-priority
default only, not a historical claim. `NEXT_PUBLIC_APP_HOST` is unused until a
second app exists.

## Layout

```text
src/
  app/(en)/            # English atlas at /, dev-only design gallery, not-found
  app/(vi)/vi/         # Vietnamese atlas at /vi/
  domains/places/      # typed dataset loaders, GeoJSON guards, search, selection
  features/explore/map/  # MapLibre canvas, layers, place and journey selection
  features/explore/shell/ # header search, journeys menu, tabbed place panel, not-found
  shared/
    components/        # UI kit and providers
    lib/               # utilities
    styles/            # design tokens
    test/              # vitest test harness

public/                # static assets, generated data, MapLibre worker
messages/              # localized UI catalogs
tests/                 # Playwright e2e and visual suites
tools/data/src/        # deterministic manifest + GeoJSON generation and validation
```

Architecture rules live in [`AGENTS.md`](./AGENTS.md) and
[`agent-skills/`](./agent-skills/).

## Tech stack

- [Next.js](https://nextjs.org/) - React framework, statically exported
- [React](https://react.dev/) - UI library
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [shadcn/ui](https://ui.shadcn.com/) - Reusable component patterns adapted for this project's Tailwind CSS and Base UI setup
- [next-intl](https://next-intl.dev/) - Locale routing, message catalogs, and formatting
- [MapLibre GL JS](https://maplibre.org/) - Interactive vector maps
- [Zod](https://zod.dev/) - Schema validation
- [TypeScript](https://www.typescriptlang.org/) - Static type checking
- [Bun](https://bun.sh/) - Runtime, package manager, and test runner for the data generator

## Data and sources

- Every mapped place stores identification confidence and links its sources;
  uncertain identifications are labeled rather than hidden.
- Pending places are catalogued and searchable but intentionally carry no
  coordinates, confidence, or sources.
- Alternative names are kept separate from the primary name.
- Editorial content (place, journey, and Bible book names/descriptions) is
  localized per locale in the generated artifacts; UI chrome lives in the web
  message catalogs.
- Content and counts shown during design previews are illustrative; the shipped
  dataset is built from traceable sources.

## CI

- `.github/workflows/ci.yml` runs typecheck, lint, and unit tests.
- `.github/workflows/e2e.yml` runs the Playwright suite.
- `.github/workflows/visual.yml` runs visual checks.

Run `bun run check` locally before pushing.

## Design system

| Token | Value |
| --- | --- |
| Deep teal | `#172B32` |
| Sand gold | `#D7B77B` |
| Parchment | `#F4F1E9` |
| Olive | `#667A69` |
| Charcoal | `#394B4A` |
| Sage | `#A9B9B0` |
| Terracotta | `#A56F4D` |

- Headings: Literata; body: Be Vietnam Pro; Scripture and historical quotations:
  Literata.
- Rounded corners of 10-14px, subtle borders instead of heavy shadows, minimal
  icons, and spacious warm neutral layouts.
