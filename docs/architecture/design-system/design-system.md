# Design System

The design system is a Tailwind v4 token layer plus a set of copy-in UI primitives. It has no dedicated package, no Storybook, and no component gallery in production; the contract is enforced by convention and by code review.

The goal:

- one source of truth for color, radius, and surface tokens
- primitives owned by the app instead of duplicated per route
- route and domain code that composes primitives, never forks them

## Contents

| Document | Covers |
| --- | --- |
| [Tokens](./tokens.md) | `@theme inline`, color groups, radius scale, typography, how the app consumes the stylesheet |
| [Theme](./theme.md) | `createThemeProvider` and forced-light routes |
| [Primitives](./primitives.md) | primitive inventory, conventions, variant API, imports, adding a primitive |
| [Registry CLI](./registry-cli.md) | `components.json` wiring, `bunx shadcn add` routing, review rules |

## Overview

```text
components.json              # registry CLI config
src/
  app/
    globals.css              # imports shared tokens, adds app-only CSS
    _components/theme-provider.tsx
  shared/
    styles/globals.css       # tokens (@theme inline, :root, .dark, base, components)
    components/
      ui/                    # primitives
      create-theme-provider.tsx
    lib/                     # utilities such as `cn`
```

| Layer | Location | Details |
| --- | --- | --- |
| Tokens | `src/shared/styles/globals.css` | [Tokens](./tokens.md) |
| Theme provider | `src/shared/components/create-theme-provider.tsx` | [Theme](./theme.md) |
| Primitives | `src/shared/components/ui/` | [Primitives](./primitives.md) |
| Registry config | `components.json` | [Registry CLI](./registry-cli.md) |

## Gallery

`src/app/(en)/design` is a dev-only gallery (`/design`) that renders the primitives with a Light/Dark/System switch. It returns 404 in production builds. It is the surface linked from [Primitives](./primitives.md).

`tests/visual/atlas-landing.spec.ts` is the visual harness: it renders the atlas landing page and writes a full-page screenshot to `test-results/visual/` for review.

```bash
bun run test:visual
```

The `Visual regression` workflow (`.github/workflows/visual.yml`) is manual and uploads the screenshots as the `visual-artifacts-linux` artifact.

## Known gaps

- Light and dark palettes are maintained by hand, so a token added to one block can be forgotten in the other. Both blocks must change in the same commit.
- The registry CLI cannot express route ownership, so blocks and templates still need manual relocation after `add`.
