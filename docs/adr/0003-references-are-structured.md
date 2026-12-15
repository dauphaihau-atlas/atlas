# References are structured; edition mapping is deferred

## Status

Amended by [0016](./0016-openbible-geocoding-catholic-editions.md).

## Context

Verses are cited as strings in most sources, and Catholic editions disagree on numbering for Psalms, Baruch with the Letter of Jeremiah, and the additions to Daniel and Esther. The app needs structured references now, independent of any translated verse text.

## Decision

A Bible Reference is structured data: book, chapter, and a verse range. Book identities come from the Catholic canon's fixed book list. The edition field and cross-edition mapping were deferred until verse text or a specific translation was added; canonical source references keep their source numbering and never store formatted citation strings as identity.

## Consequences

- Filtering, counts, and links operate on structured fields, not parsed strings.
- Adding an Edition later is a mapping step over existing references, not a rewrite.
- Canonical source references keep one declared source numbering so stored identities stay internally consistent.
- Cross-edition display waited on that mapping, which has since landed:
  OpenBible references are the only imported references; Atlas stores them as
  canonical OSIS source references and maps them to the NABRE and KPV display
  editions (ADR 0016). No editorial reference set remains.

## Alternatives Considered

- Pin an edition immediately: correct for text, but adds a dependency while no edition or verse text exists.
- Store citation strings only: simplest seed authoring, permanently blocks filtering and edition mapping.
