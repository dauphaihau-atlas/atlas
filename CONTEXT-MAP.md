# Context Map

Atlas has multiple domain contexts. Each context owns its own glossary and relationships; architectural choices and tradeoffs live in [docs/adr/](./docs/adr/).

## Contexts

- [Places](./docs/domain/places/CONTEXT.md) - Biblical locations, modern sites, candidate identifications, and names.
- [Journeys](./docs/domain/journeys/CONTEXT.md) - Editorial routes as ordered stops on places.
- [Bible References](./docs/domain/bible-references/CONTEXT.md) - Imported passages shown on place details.
- [Provenance](./docs/domain/provenance/CONTEXT.md) - Dataset lock, source citations, licenses, and attribution.
- [Search](./docs/domain/search/CONTEXT.md) - Discovery across places and journeys.

## Relationships

- **Places -> Provenance**: Every imported Identification and imported Place Name cites a Source; editorial Vietnamese names and contexts are Atlas content, not Dataset facts.
- **Bible References -> Places**: A Bible reference has place mentions, and each mention links one passage to one place.
- **Bible References -> Provenance**: The canon and edition scope of imported references come from a dataset with its own license.
- **Journeys -> Places**: A journey is an ordered list of stops, and every stop references one place.
- **Journeys -> Bible References**: Journeys cite no Bible References in the MVP; `referenceIds` is empty.
- **Search -> Places / Journeys**: Search reads those contexts and owns none of their data. It does not return Bible References.
