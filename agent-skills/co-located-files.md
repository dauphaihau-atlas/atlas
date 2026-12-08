# Co-Located Files

Use route-local placement by default.

Rules:
- Components, hooks, providers, and other files that are specific to one page or route segment belong inside that route tree under `app/`.
- Shared UI that is reused across pages belongs in `packages/shared/src/components/`.
- Route-specific helper folders should use the `_` prefix, such as `_components/`, `_hooks/`, and `_forms/`.
- Use those private `_`-prefixed folders when the code is only meant for that route subtree.

Example:

```text
app/
  atlas/
    page.tsx
    _hooks/
    _components/
      atlas-shell.tsx
      map-canvas.tsx
      atlas-toolbar.tsx
      region-filter.tsx
      layout/
        header.tsx
        footer.tsx

  places/
    page.tsx
    _forms/
      place-filter.schema.ts
    [placeId]/
      layout.tsx
      _components/
        place-detail.tsx
        place-sidebar.tsx
        place-references.tsx
        place-provider.tsx
      page.tsx
      _hooks/

  journeys/
    page.tsx
    [journeyId]/
      page.tsx
```
