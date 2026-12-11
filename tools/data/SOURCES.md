# Data sources

Geography and reference links are imported from OpenBible.info, the only place
and reference source; books, journey eras, and journeys are editorial. There is no
traditions dataset or artifact. Book abbreviations follow published Catholic
reference lists rather than invented short forms. This file records the exact
sources the import pipeline and the editorial files draw on.

## OpenBible Bible-Geocoding-Data

- Source: https://github.com/openbibleinfo/Bible-Geocoding-Data
- Pinned commit: `7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f` (2021-11-01),
  recorded with its SHA-256 in `openbible.lock.json`.
- Imported files: `data/ancient.jsonl`, `data/modern.jsonl`,
  `data/source.jsonl`.
- License: CC BY 4.0. Attribution is required and is carried in manifest
  schema v8.
- Coordinates derived from OpenStreetMap remain under ODbL 1.0; that license
  and attribution are recorded separately from the dataset's CC BY 4.0.
- Images shipped with the dataset are not imported.
- OpenBible is the only source of places, modern sites, identifications, place
  names, and Bible references; the adapter in `src/import/openbible/` converts
  its records into Atlas's schema. Biblical context is an editorial overlay
  (`src/sources/contexts.ts`) keyed by place slug and attached after import.
- References are 66-book ESV/OSIS. Atlas stores them as canonical source
  references and maps them to the NABRE and KPV display editions. OpenBible
  supplies no deuterocanonical references, and no editorial reference set
  remains, so those references are absent.
- OpenBible's multi-valued `types` list is imported verbatim on every place.
  `primaryType` is the first listed token in the adapter's precedence order, and
  `category` (`city`, `region`, `landmark`, `waterway`) is derived from it for
  display compatibility; filters use the raw tokens. OpenBible's `special`
  marker is kept in `types` but is never offered as a filter.
- The imported places carry English names only. Vietnamese display names come
  from the editorial overlay in `src/sources/place-names.vi.ts`, keyed by
  imported slug and modern-site id; unlisted records fall back to English.
  Stale overlay keys fail generation. Authored Biblical context and key passage
  ids are localized independently of the imported name.
- Journeys and eras are editorial (`src/sources/journeys.ts`,
  `src/sources/eras.ts`) and reference OpenBible place slugs; journeys are
  stops-only with empty `referenceIds`. There is no traditions dataset or artifact.

The snapshot is fetched into a gitignored cache. Raw snapshots and generated
artifacts are not committed to the repository.

## Versification mapping

- Source: https://github.com/ubsicap/versification_json
- Files: `examples/eng.json` and `org.json`.
- License: MIT.
- Purpose: maps ESV/OSIS numbering to original/Hebrew versification; NABRE
  Psalm and cross-chapter numbering follows this mapping.

## English abbreviations

- United States Conference of Catholic Bishops, *Style Guide*, 2nd ed.,
  chapter 3, "Capitalization and Abbreviation", table "The following citation
  abbreviations are frequently used in biblical citations":
  https://assets.noviams.com/novi-file-uploads/acp/Style_Guide/USCCB_Style_Guide_2nd_Edition_reduced_size.pdf
- *Abbreviations for the Books in the Catholic Bible* (Catholic Bible reading
  aid; used to cross-check the same forms and for Revelation):
  https://www.acatholic.org/wp-content/uploads/Abbreviations-of-the-Books-of-Catholic-Bible.pdf

The USCCB guide lists `Rev` for Revelation, while the NABRE convention and the
Catholic Bible sheet use `Rv`. This pipeline follows the NABRE form (`Rv`)
because the badges cite NABRE-style references; every other English
abbreviation is the USCCB guide form.

## Vietnamese abbreviations

- Augustinô, "Bảng chỉ dẫn ký hiệu viết tắt trong Kinh Thánh":
  https://augustino.net/bang-ky-hieu-viet-tat-trong-kinh-thanh
- Nhà Sách Công Giáo Việt Nam, "Giải thích những ký hiệu viết tắt trong Kinh Thánh":
  https://sachconggiao.vn/bai-viet/giai-thich-nhung-ky-hieu-viet-tat-trong-kinh-thanh

Both lists agree on the standard Vietnamese Catholic forms used here,
including `St`, `1 V`, `Tv`, `Cn`, `Mt`, `Ga`, `Cv`, `1 Cr`, `1 Tx`, `Hr`,
`Gc`, `1 Pr`, and `Kh`. Some other Vietnamese style sheets abbreviate Hebrews
as `Dt` (Do-thái), e.g. https://giaoly.org/glcgvn/Ch%E1%BB%AF%20vi%E1%BA%BFt%20t%E1%BA%AFt.htm;
this dataset follows the two sources above and uses `Hr`.

## Invariants

- Every `keyReferenceIds` entry resolves to a reference that mentions the place.
- Every book has a non-empty `abbreviation` for both `vi` and `en`.
- Abbreviations are at most 12 characters.
- Abbreviations are unique within each locale, so a badge such as `1 V 6:1-2`
  unambiguously names one book.
