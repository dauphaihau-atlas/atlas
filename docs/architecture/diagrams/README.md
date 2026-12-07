# Architecture Diagrams

Standalone Archify pages for the atlas data and map pipeline. Open an
`index.html` directly or serve this directory to browse the interactive views.

| Diagram | Shows |
| --- | --- |
| [Atlas data pipeline](./atlas-data-pipeline/index.html) | End-to-end OpenBible import through schema v9 artifacts (startup summaries, lazy details/references, facets) to the static-export atlas runtime |
| [Build workflow](./build-workflow/index.html) | Build-time workflow: pinned snapshot → adapter/versification → PlacesSource → validation → schema v9 artifacts → static export |
| [Runtime load](./runtime-load/index.html) | Browser sequence: manifest v9 → startup summaries/facets → filtered map render → lazy place-details and references |
| [Map composition](./map-composition/index.html) | Atlas shell, static dataset boundary, MapCanvas, MapLibre sources/layers, and the data-sources sheet |
| [Source model](./source-model/index.html) | Schema v9 source-model ERD for places, modern sites, identifications, books, references, journeys, and eras; no traditions |

These pages were generated with Archify. Their candidates and verification
receipts remain in the `.archify/` workspaces, not in this directory.
