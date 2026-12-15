# Atlas

A modern interactive map of the biblical world where you can explore places,
journeys, and Scriptures.

Atlas is a statically exported Next.js app with build-time data; there is no
backend.

## Demo

- **Deployed:** `https://atlas.hau.sarl`
- **Local:** `http://localhost:5102`

## Product Capabilities

- **Map-first experience** — the map is the primary surface; panels stay out of its way.
- **Explore the biblical world** — zoom, pan, clustered markers, and location confidence at a glance.
- **Search places and journeys** — one search across both, including alternative names.
- **Filter places** — by testament, book, confidence, and place type.
- **Place profiles** — biblical context, geography, photos, names, and passages in one view.
- **Every place accounted for** — mapped locations and pending places remain browsable.
- **Traceable locations** — confidence and source attribution on every mapped place.
- **Scripture in context** — passages grouped by book and chapter, with links to the text.
- **Follow a journey** — routes with stop-by-stop guidance.
- **Scripture footprint** — reference totals, testament balance, and most-referenced books.
- **Shareable views** — link directly to a place, journey, or filtered map.
- **Help and feedback** — in-app guidance, data sources, and issue reporting.
- **Editorial experience** — historical map styling with restrained, modern controls.
- **Works across screen sizes** — desktop exploration and map-first mobile.
- **English and Vietnamese** — localized interface with browser-language detection.

## Setup

```bash
bun install
bun run dev     # app on http://localhost:5102
bun run build   # static export in out/
```

- [Local setup](./docs/operations/local-setup.md) — prerequisites, data artifacts, and static export
- [Domain model](./CONTEXT-MAP.md) — contexts, glossaries, and relationships
- [Architecture decisions](./docs/adr/) — all ADRs
- [Application structure](./docs/architecture/application-structure.md) — app, domain, and shared ownership
- [Design system](./docs/architecture/design-system/design-system.md) — tokens and primitives
- [Architecture diagrams](https://dauphaihau-atlas.github.io/atlas/) — rendered pipeline and map diagrams (sources in `docs/architecture/diagrams/`)
- [Agent guide](./AGENTS.md) — repository routing and web rules
- [Verification and evidence](./docs/agents/evidence.md) — checks and change-class evidence

## Engineering

- **Domain model** — contexts live at [`CONTEXT-MAP.md`](./CONTEXT-MAP.md) and [`docs/domain/`](./docs/domain/).
- **Architecture decisions** — all ADRs live under [`docs/adr/`](./docs/adr/).
- **Verification** — `./scripts/verify` runs the data and web checks from the repository root.
- **Agent harness** — repository routing in `AGENTS.md`, domain lookup in `tools/agent/repo-map`, and web rules in `agent-skills/`.
- **Contribution workflow** — evidence, issue tracking, and pull-request guidance live at [`docs/agents/evidence.md`](./docs/agents/evidence.md), [`docs/agents/issue-tracker.md`](./docs/agents/issue-tracker.md), and [`.github/pull_request_template.md`](./.github/pull_request_template.md).

## Commands

- `bun run generate:data` — regenerate atlas data
- `bun run check:data` — validate generated data
- `bun run check` — typecheck, lint, and unit tests
- `bun run test:e2e` — Playwright smoke suite
- `./scripts/verify [target]` — `all`, `data`, `web`, `app`, `e2e`, `generate`, `export`

## Contact

For any inquiries or feedback, feel free to contact [me](mailto:hi@hau.sarl).
