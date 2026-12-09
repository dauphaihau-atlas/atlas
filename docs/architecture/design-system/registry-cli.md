# Registry CLI

Part of the [design system](./design-system.md). Primitives are described in [Primitives](./primitives.md); token edits belong in [Tokens](./tokens.md).

The repository has one `components.json` at its root so `bunx shadcn@4.12.0 add` routes files to the right place instead of guessing.

## Configuration

`components.json` maps:

| Alias | Path |
| --- | --- |
| `ui` | `@/shared/components/ui` |
| `components` | `@/app/_components` |
| `lib` | `@/shared/lib` |
| `hooks` | `@/shared/hooks` |
| `utils` | `@/shared/lib/utils` |

It also sets:

- `style: "base-nova"` — the Base UI style. It matches the `@base-ui/react` primitives; the default Radix style would inject `radix-ui` dependencies and a second primitive convention.
- `baseColor: "neutral"` — the palette is OKLCH gray.
- `iconLibrary: "lucide"`.
- `tailwind.css` pointing at `src/shared/styles/globals.css`, the single source of truth for tokens.

## Commands

Run from the repository root:

```bash
bunx shadcn@4.12.0 add button --dry-run
```

`info` is the cheap validity check after editing `components.json`; it reports the resolved framework, style, base, icon library, and aliases.

## Routing

Verified with `--dry-run`:

- `registry:ui` items land in `src/shared/components/ui/`.
- `registry:component` / `registry:block` files land in `src/app/_components/`; pages they generate land under `src/app/`. Move both to the route's `_components/` folder per `application-structure.md`.
- `registry:lib` / hook items resolve through the `lib` and `hooks` aliases (`@/shared/lib`, `@/shared/hooks`).

## Rules

- Always inspect with `--dry-run` or `--diff` before applying. The registry is upstream of these primitives, so a plain `add` reports `overwrite` for files that carry local additions (`destructive-solid` button variant, `icon-xl`, `nativeButton`/`render` passthrough, `destructive-surface` tokens). Merge by hand.
- Never let the CLI rewrite `src/shared/styles/globals.css` tokens wholesale; it would replace the custom palette with registry defaults.
- Add or update the primitives you touched in the [Primitives](./primitives.md) inventory.

---

[← Design System overview](./design-system.md)
