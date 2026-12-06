# Tokens

Part of the [design system](./design-system.md).

All design tokens live in `packages/shared/styles/globals.css`. Do not declare semantic colors in an app's `globals.css`.

## File structure

The stylesheet has four parts:

1. `@theme inline` — maps each CSS variable into a Tailwind utility namespace (`--color-*`, `--radius-*`, `--font-*`).
2. `:root` — light values.
3. `.dark` — dark values.
4. `@layer base` — global element defaults.

## Color tokens

| Group | Tokens |
| --- | --- |
| Surfaces | `background`, `foreground`, `surface`, `surface-foreground`, `card`, `card-foreground`, `popover`, `popover-foreground` |
| Accents | `primary`, `primary-foreground`, `secondary`, `secondary-foreground`, `muted`, `muted-foreground`, `accent`, `accent-foreground` |
| Destructive | `destructive`, `destructive-solid`, `destructive-solid-foreground`, `destructive-solid-hover`, `destructive-surface`, `destructive-surface-foreground`, `destructive-surface-hover` |
| Form | `border`, `input`, `ring` |
| Data viz | `chart-1` … `chart-5` |
| Confidence | `confidence-high`, `confidence-medium`, `confidence-low`, `confidence-uncertain` |
| Sidebar | `sidebar`, `sidebar-foreground`, `sidebar-primary`, `sidebar-primary-foreground`, `sidebar-accent`, `sidebar-accent-foreground`, `sidebar-border`, `sidebar-ring` |

Colors are OKLCH in `:root` and `.dark`, except the destructive-solid/surface family, which is hex for exact brand values. New tokens follow the OKLCH form and must be declared in both `:root` and `.dark`.

`surface` is derived with `color-mix(in oklab, …)` so it tracks the dark palette automatically; do not replace it with a literal color.

## Radius scale

`--radius: 0.625rem` is the base; every other step is a multiple of it, and Tailwind's `rounded-sm|md|lg|xl|2xl|3xl|4xl` map to the scale.

| Token | Multiplier |
| --- | --- |
| `--radius-sm` | 0.6 |
| `--radius-md` | 0.8 |
| `--radius-lg` | 1.0 |
| `--radius-xl` | 1.4 |
| `--radius-2xl` | 1.8 |
| `--radius-3xl` | 2.2 |
| `--radius-4xl` | 2.6 |

Changing `--radius` rescales the whole system. Do not hardcode `rounded-[10px]`-style values; the existing primitives clamp with `rounded-[min(var(--radius-md),10px)]` when they need a ceiling.

## Typography

`--font-sans` (Be Vietnam Pro), `--font-serif` and `--font-reading` (Literata) and `--font-mono` (Geist Mono) are set by `next/font/local` from the WOFF2 files in `apps/atlas/src/app/fonts/`, and mapped in `apps/atlas/src/app/globals.css`. `--font-heading` aliases `--font-sans`. Tailwind's `font-sans`/`font-serif`/`font-reading`/`font-mono` utilities are the only supported entry points; do not name font families in components.

## How apps consume tokens

Both apps import the shared file and add only app-specific CSS on top.

`apps/atlas/src/app/globals.css`:

```css
@import "tailwindcss";
@import "shadcn/tailwind.css";
@import "tw-animate-css";

@source "../../../../packages/shared/src";

@custom-variant dark (&:is(.dark *));

@import "@elora/shared/styles/globals.css";
```

Order matters: Tailwind and its plugins first, then `@source` declarations so the shared package's class names are scanned, then the token file.

The app file additionally owns app-only CSS that must not leak to the shared package:

- `.app-scrollbar` — thin themed scrollbars
- `fade-in`
- a `prefers-reduced-motion` block that disables animation

Anything reusable by both apps belongs in `packages/shared/styles/globals.css` instead.

## Rules

- A new color, radius, or surface is a token in the shared stylesheet, not a literal in a component. See [Primitives](./primitives.md) for how primitives consume tokens.
- Tokens are consumed through Tailwind utilities (`bg-muted`, `border-input`, `rounded-lg`), never via `var(--…)` in class strings when a utility exists.
- Add the token to `:root` and `.dark` in the same commit; nothing verifies the pair.

---

[← Design System overview](./design-system.md)
