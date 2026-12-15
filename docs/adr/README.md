# Architecture Decision Records

This directory holds Atlas's architecture decisions. Each ADR records one
decision that was hard to reverse, the context that forced it, and its
consequences.

## Format

- One file per decision: `NNNN-short-title.md`.
- Sections: Status, Context, Decision, Consequences, Alternatives Considered.
- Status is `Proposed`, `Accepted`, `Amended`, `Superseded`, or `Deprecated`.
- Numbers are never reused; a superseded ADR keeps its number and links to its
  replacement.

## Index

- [0001](./0001-catholic-only-canon.md) - The atlas models the Catholic canon only; OpenBible covers no Deuterocanonical geography or references.
- [0002](./0002-identifications-carry-coordinates.md) - Coordinates belong to modern sites via identifications, not to places.
- [0003](./0003-references-are-structured.md) - References are structured by book/chapter/verse; edition mapping is deferred. Amended by 0016.
- [0004](./0004-openstreetmap-as-tiles-only.md) - OSM is used as hosted tiles only.
- [0011](./0011-editorial-data-lives-in-versioned-files.md) - Curation lives in versioned files applied by validating scripts.
- [0013](./0013-static-site-with-build-time-data.md) - Atlas is a static export fed by build-time data artifacts.
- [0014](./0014-seed-first-schema-adapters-deferred.md) - The schema is built and proven with seed data; dataset adapters were deferred. Superseded by 0016.
- [0015](./0015-browser-language-detection.md) - Locale entry is chosen in the browser on `/`, with English as the fallback.
- [0016](./0016-openbible-geocoding-catholic-editions.md) - OpenBible is the only place and reference source; OSIS references map to the Catholic editions, while books, eras, and journeys remain editorial.

## Status summary

- **Accepted**: 0001, 0002, 0004, 0011, 0013, 0015, 0016.
- **Amended**: 0003 (by 0016).
- **Superseded**: 0014 (by 0016).

ADRs 0005–0010 and 0012 described an earlier OpenBible/import pipeline that was
withdrawn with the seed-first pivot in ADR 0014. Their numbers are retired and
not reused; the import concerns they covered are now decided in ADR 0016.

Contexts and their relationships are described in
[CONTEXT-MAP.md](../../CONTEXT-MAP.md); domain glossaries live under
[`docs/domain/`](../domain/).
