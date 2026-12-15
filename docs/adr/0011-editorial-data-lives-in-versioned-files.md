# Editorial data lives in versioned files

## Status

Accepted.

## Context

Places, identifications, names, and journeys need editorial curation. An admin UI would be a second product surface with its own auth, validation, and deployment; direct database edits leave no review trail.

## Decision

Editorial data lives in versioned files in the repository and is applied by scripts that validate it against the schema and generate the static artifacts. Review happens through the same pull-request and verification flow as code. There is no runtime database.

## Consequences

- Editorial changes are reviewed, diffable, and reproducible.
- Schema validation runs before artifacts are written; invalid seed fails the build.
- The MVP has no admin surface; a later admin UI must write the same files or a shared command layer.
- Large curated sets stay in text formats, not spreadsheets.
- A review queue for unresolved imported mentions is deferred until adapters exist.

## Alternatives Considered

- Internal admin UI: friendlier to non-engineers, but a large surface before the data model is stable.
- Direct database edits: fastest, but no review trail and no reproducibility.
