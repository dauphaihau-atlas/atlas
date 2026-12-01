# Elora Web

Bun + Turborepo monorepo for the Elora web clients.

## Workspaces

| Workspace | Package | Port | Purpose |
| --- | --- | --- | --- |
| `apps/app` | `elora-web-app` | 5102 | Atlas application (`app.elora.hau.sarl`) |
| `apps/marketing` | `elora-web-marketing` | 5101 | Public landing site (`elora.hau.sarl`) |
| `packages/shared` | `@elora/shared` | — | Shared UI primitives, API client, and domain route constants |

The app talks to the API at `http://localhost:5100` (`api.elora.hau.sarl`).

## Commands

```bash
bun install

bun run dev              # app on 5102
bun run dev:marketing    # marketing on 5101

bun run check            # typecheck + lint + unit tests
bun run typecheck        # every workspace
bun run test             # vitest
bun run build            # turbo build for both apps

bun run generate:api-types   # regenerate packages/shared/src/api/generated/openapi.d.ts
bun run test:e2e             # Playwright smoke suite for apps/app
```

`generate:api-types` reads `../api/api/openapi.json` through
`API_SPEC_PATH` while developing locally, or the published
`@dauphaihau-elora/api-spec` package when installed. See
[`packages/shared/src/api/README.md`](./packages/shared/src/api/README.md).

## Layout

```text
apps/app/src/
  app/        # routes: atlas home, places, journeys, bible, timeline
  domains/    # atlas, places, journeys, bible-references
  shared/     # app-only hooks and UI primitives

packages/shared/src/
  api/        # generated contract types
  components/ # shared UI kit and providers
  domains/    # shared route constants for places, journeys, bible, periods, saved places
  lib/        # API client, env, logging, utilities
  test/       # vitest + msw harness
```

Architecture rules live in [`AGENTS.md`](./AGENTS.md) and
[`agent-skills/`](./agent-skills/).
