# Design System

The design system is a shared Tailwind v4 token layer plus a set of copy-in UI primitives. It has no dedicated package, no Storybook, and no component gallery; the contract is enforced by convention and by code review.

The goal:

- one source of truth for color, radius, and surface tokens
- primitives that are shared by both Next.js apps instead of duplicated
- route and domain code that composes primitives, never forks them

## Contents

| Document | Covers |
| --- | --- |
| [Tokens](./tokens.md) | `@theme inline`, color groups, radius scale, typography, how apps consume the stylesheet |
| [Theme](./theme.md) | `createThemeProvider` and forced-light routes |
| [Primitives](./primitives.md) | primitive inventory, conventions, variant API, imports, adding a primitive |
| [Registry CLI](./registry-cli.md) | `components.json` wiring, `bunx shadcn add` routing, review rules |

## Overview

```text
packages/shared/
  components.json            # registry CLI config (shared workspace)
  styles/
    globals.css              # tokens (@theme inline, :root, .dark, base, components)
  src/
    components/
      ui/                    # shared primitives
      create-theme-provider.tsx

apps/atlas/
  components.json            # registry CLI config (app workspace)
  src/
    app/globals.css          # imports shared tokens, adds app-only CSS
    app/_components/theme-provider.tsx
    shared/ui/               # app-only primitives

```

| Layer | Location | Scope | Details |
| --- | --- | --- | --- |
| Tokens | `packages/shared/styles/globals.css` | app | [Tokens](./tokens.md) |
| Theme provider | `packages/shared/src/components/create-theme-provider.tsx` | app | [Theme](./theme.md) |
| Shared primitives | `packages/shared/src/components/ui/` | app | [Primitives](./primitives.md) |
| App primitives | `apps/atlas/src/shared/ui/` | app only | [Primitives](./primitives.md) |
| Registry config | `packages/shared/components.json`, `apps/atlas/components.json` | CLI only | [Registry CLI](./registry-cli.md) |

## Gallery

`apps/atlas/src/app/design` is a dev-only gallery (`/design`) that renders the primitives from `packages/shared/src/components/ui` and `apps/atlas/src/shared/ui` with a Light/Dark/System switch. It returns 404 in production builds. It is the surface linked from [Primitives](./primitives.md).

`apps/atlas/tests/visual/atlas-landing.spec.ts` is the visual harness: it renders the atlas landing page and writes a full-page screenshot to `apps/atlas/test-results/visual/` for review.

```bash
bun run --cwd apps/atlas test:visual
```

The `Visual regression` workflow (`.github/workflows/visual.yml`) is manual and uploads the screenshots as the `visual-artifacts-linux` artifact.

## Known gaps

- Light and dark palettes are maintained by hand, so a token added to one block can be forgotten in the other. Both blocks must change in the same commit.
- `packages/shared/src/components/ui/` and `apps/atlas/src/shared/ui/` both exist; which one owns a given primitive is convention only.
- The registry CLI cannot express route ownership, so blocks and templates still need manual relocation after `add`.
