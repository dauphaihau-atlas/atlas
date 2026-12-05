# Architecture Diagrams

Standalone Archify pages for the atlas data and map pipeline. Open an
`index.html` directly or serve this directory to browse the interactive views.

| Diagram | Shows |
| --- | --- |
| [Atlas data pipeline](./atlas-data-pipeline/index.html) | End-to-end OpenBible import through manifest v8 artifacts to the static-export atlas runtime, with the agent entry points |
| [Build workflow](./build-workflow/index.html) | Build-time workflow: pinned snapshot → adapter/versification → PlacesSource → validation → schema v8 artifacts → static export |
| [Runtime load](./runtime-load/index.html) | Browser sequence: manifest v8 → dataset cache/fetch → places, references, books, journeys → first map render |
| [Map composition](./map-composition/index.html) | Atlas shell, static datasets, MapCanvas, MapLibre sources/layers, and the data-sources sheet |
| [Source model](./source-model/index.html) | Schema v8 ERD for places, modern sites, identifications, books, references, journeys, and eras; no traditions |

These pages were generated with Archify. Their candidates and verification
receipts remain in the `.archify/` workspaces, not in this directory.
