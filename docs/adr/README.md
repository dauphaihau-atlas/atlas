# Architecture Decision Records

This directory holds Atlas web-specific architecture decisions. Each ADR
records one decision that was hard to reverse, the context that forced it, and
its consequences.

## Format

- One file per decision: `NNNN-short-title.md`.
- Sections: Status, Context, Decision, Consequences, Alternatives Considered.
- Status is `Proposed`, `Accepted`, `Amended`, `Superseded`, or `Deprecated`.
- Numbers are never reused; a superseded ADR keeps its number and links to its
  replacement.

## Index

- [0004](./0004-openstreetmap-as-tiles-only.md) - OSM is used as hosted tiles only.
- [0013](./0013-static-site-with-build-time-data.md) - Atlas is a static export fed by build-time data artifacts.
- [0015](./0015-browser-language-detection.md) - Locale entry is chosen in the browser on `/`, with English as the fallback.

## Status summary

- **Accepted**: 0004, 0013, 0015.

Shared domain and data-model decisions are maintained with the shared domain
documentation. These web decisions cover static export, map tiles, and locale
entry only.
