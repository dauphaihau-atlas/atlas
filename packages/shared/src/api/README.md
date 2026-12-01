# API Types

`generated/openapi.d.ts` is produced by
[`scripts/generate-api-types.mjs`](../../../../scripts/generate-api-types.mjs)
from the API workspace contract at `apps/api/api/openapi.json`, or from the
published `@dauphaihau-elora/api-spec` package when one is installed.

Run the generator from `apps/web`:

```bash
# Bootstrap from the sibling api workspace
API_SPEC_PATH=../api/api/openapi.json bun run generate:api-types

# Or use the installed contract package
bun run generate:api-types
```

The generated module is committed so a typecheck never needs registry access.
The `contract` CI job re-runs the generator with `--check` to catch drift.
Never edit the generated file by hand. See
[`generated/README.md`](./generated/README.md) for the full resolution order.
