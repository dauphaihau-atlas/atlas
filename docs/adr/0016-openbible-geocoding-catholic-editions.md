# Import OpenBible geography and map OSIS references to Catholic editions

## Status

Accepted. Amended 2026-12-05: OpenBible is now the only source of places,
modern sites, identifications, names, and references; the editorial seed
fixtures were deleted rather than overlaid.

## Context

ADR 0014 deferred dataset adapters so the schema could be proven with seed data.
That schema is settled: places, identifications, structured references, and journeys are consumed by
the app as validated build-time artifacts
(ADRs 0003 and 0013). The atlas now needs real geography and a reference index
instead of hand-authored fixtures.

OpenBible.info's Bible-Geocoding-Data is the best available open dataset for
place candidates and verse-to-place links, but it is a Protestant resource. Its
references are 66-book OSIS, while Atlas models the 73-book Catholic canon only
(ADR 0001) and displays NABRE English and KPV Vietnamese editions. Psalm and
cross-chapter numbering also differs between the ESV/OSIS baseline and Catholic
editions.

The earlier design kept hand-authored seed places, modern sites, references, and
traditions as an editorial layer over the import. That layer made the imported
counts and identities ambiguous, duplicated OpenBible facts under Atlas IDs, and
kept custom deuterocanonical places (for example Modein and Bethulia) outside
any source. It is removed: the seed fixtures are deleted, and the adapter is the
sole producer of those datasets.

## Decision

- **OpenBible.info Bible-Geocoding-Data** is the only source of **places,
  modern sites, identifications, place names, and Bible references**. It is
  pinned at commit `7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f` (2021-11-01). The
  imported files are `data/ancient.jsonl`, `data/modern.jsonl`, and
  `data/source.jsonl`.
- The dataset is licensed **CC BY 4.0**. Coordinates derived from
  OpenStreetMap remain **ODbL 1.0** and keep that license. Images shipped with
  the dataset are **not imported**.
- Atlas keeps the **73-book Catholic canon as its only canon**; ADR 0001 is
  unchanged. OpenBible's 66-book OSIS references are stored as **canonical
  source references** and displayed in the Catholic editions (NABRE English,
  KPV Vietnamese) through a versification mapping.
- The **ESV/OSIS to original/Hebrew versification mapping** is vendored from
  `ubsicap/versification_json` (MIT), specifically `examples/eng.json` and
  `org.json`. NABRE Psalm and cross-chapter numbering follows that mapping.
- OpenBible contributes **no deuterocanonical geography or references**.
  Because the editorial place and reference datasets are deleted, Atlas stores
  none: no custom place such as Modein, Bethulia, Petra, or Sepphoris, and no
  editorial deuterocanonical reference is authored or overlaid.
- The editorial files that remain are **`books.ts`** (the 73-book canon, book
  names, and abbreviations), **`eras.ts`** (journey period groupings), and
  **`journeys.ts`** (editorial itineraries). They are hand-authored and are not
  OpenBible data. Places, modern sites, identifications, names, references,
  are adapter output.
- **Journeys** are editorial ordered stops over OpenBible place slugs. They are
  stops-only: `referenceIds` is empty for every journey, and no editorial place
  layer exists under them. **Traditions** is removed from the model; no dataset
  or artifact is emitted.
- OpenBible supplies English names only. The Vietnamese locale therefore falls
  back to the **English primary place name** for every imported place; there is
  no curated Vietnamese overlay.
- **Tier and identification classification are adapter defaults**, not
  editorial judgement. The adapter assigns tier 2 to places with a top score of
  at least 900 and at least 20 verses, and tier 3 otherwise; category comes from
  OpenBible place types; status and confidence are derived from OpenBible
  scores. The raw OpenBible scores are retained on each record rather than
  collapsed away.
- The snapshot is pinned by **commit and SHA-256** in
  `tools/data/openbible.lock.json` and fetched into a **gitignored
  cache**. Raw snapshots and generated artifacts are not committed.
- Manifest **schema v8** carries per-dataset license and attribution plus the
  pinned source snapshot.
- OpenBible source records keep their stable identifiers as dataset records, so
  the provenance model (Dataset Snapshot, License, Attribution, Source) applies
  to every imported place, name, and reference.

## Consequences

- Data changes require a rebuild and redeploy; there is no runtime fetch
  (ADR 0013).
- The generated atlas holds **1,342 places** (**1,335 mapped**, **7
  pending**), **5,037 references**, and **24 journeys**. It
  stays within the static artifact budget but is reviewed as generated data,
  not by hand.
- An **attribution surface** (the header data-sources sheet) is required and
  must credit OpenBible (CC BY 4.0), OpenStreetMap (ODbL 1.0), and the
  versification mapping (MIT).
- Catholic coverage is incomplete: OpenBible supplies no deuterocanonical
  geography or references, so those books have no places or references in the
  atlas until a Catholic source or curated data is added. The canon remains 73
  books, but the data does not yet cover them.
- Imported places display their English names in the Vietnamese locale, so
  Vietnamese place labels are an acknowledged product gap.
- Tiers and confidence reflect OpenBible's scores and Atlas's adapter rules, not
  editorial review; no one has hand-checked every identification.
- The adapter converts OpenBible records into Atlas's schema without changing
  the app contract, fulfilling the condition ADR 0014 set. There is no seed
  fallback: if the snapshot is unavailable or a place is absent from it, that
  place is absent from the atlas.
- ADR 0003's deferred edition mapping now exists: canonical OSIS references and
  the NABRE display mapping are both stored.

## Alternatives Considered

- **Keep the seed only**: avoids licensing and import work, but leaves the atlas
  without real geography and reference coverage.
- **Overlay editorial seed on the import**: preserves custom deuterocanonical
  places and curated Vietnamese names, but keeps two competing sources of truth
  and obscures which facts are OpenBible's.
- **Import OpenBible references directly as Catholic references**: simplest
  import, but wrong canon scope and wrong Psalm numbering; rejects ADR 0001 or
  silently misnumbers references.
- **Hand-curate all geography**: no external license, but infeasible at the
  needed size and depth.
- **Commit the raw snapshot and artifacts**: simplifies reproducibility, but
  bloats the repository and mixes generated data with reviewed sources.
