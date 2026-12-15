# Seed-first schema; dataset adapters are deferred

## Status

Superseded by [0016](./0016-openbible-geocoding-catholic-editions.md).

## Context

The UI and domain model can be built without committing to an external dataset. Dataset choice, licensing, and coverage are uncertain, while the application's own schema — places, identifications, references, journeys, traditions — is what the interface and future imports must converge on.

## Decision

Atlas builds against its own schema with hand-authored seed data of roughly 40–60 places. The seed deliberately covers the hard cases: certain places, disputed candidates, a region or line feature, an unknown location, Deuterocanonical places, sparse and dense reference usage, a few journeys, and traditional sites. Every record uses Atlas IDs and may carry external identifiers for later matching. Dataset adapters, snapshots, license gates, and import mapping are deferred until a real dataset is chosen; when added, they convert into this schema without changing the app contract.

## Consequences

- No OpenBible import, snapshot fetching, license gate, or imported-confidence calibration exists yet; those ADRs are withdrawn.
- Confidence and tradition are editorial and must be presented as illustrative seed data.
- Seed validation is the contract: the build fails on schema violations, so the UI always consumes a valid model.
- Adding a dataset later means writing an adapter and mapping external IDs/book names, not reshaping the app.
- The seed must stay small enough to review and large enough to exercise every entity.
- The deferral has ended: ADR 0016 implements the OpenBible adapter against this
  schema. The seed places, modern sites, references, and traditions were removed
  when the adapter landed; seed data and imported data no longer coexist.

## Alternatives Considered

- Import OpenBible now: real geography early, but data licensing, coverage, and adapter work would drive the product before the UI model is settled.
- Wait for a complete Catholic dataset before designing the schema: blocks all interface work behind an uncertain dependency.
