# Theme

Part of the [design system](./design-system.md). Tokens live in [Tokens](./tokens.md).

`createThemeProvider(shouldForceLightTheme)` wraps `next-themes` with `attribute="class"`, `defaultTheme="system"`, `enableSystem`, and `disableTransitionOnChange`.

It lives at `packages/shared/src/components/create-theme-provider.tsx`.

## Behavior

The app passes a predicate for routes that must render light.

| App | Forced-light routes |
| --- | --- |
| app | `/` |

## Per-app provider

Each app owns a one-line provider file that supplies only its predicate:

`apps/atlas/src/app/_components/theme-provider.tsx`:

```tsx
'use client';

import { createThemeProvider } from '@shared/components/create-theme-provider';

function shouldForceLightTheme(pathname: string | null) {
  return pathname === '/';
}

export default createThemeProvider(shouldForceLightTheme);
```

The app wraps its root layout with that provider.

## Rules

- Do not add a second `next-themes` provider or a separate `attribute` strategy; the class-based dark mode is what the tokens in [Tokens](./tokens.md) target.
- Keep each app's predicate limited to its own routes; forcing light is a route policy, not a component concern.
- Components never call `useTheme` for initial theme decisions; they consume token utilities and let the provider own the class.

---

[← Design System overview](./design-system.md)
