# Architecture Diagrams

Interactive Archify pages for the atlas data and map pipeline, published from
this repository's `production` branch to GitHub Pages:

https://dauphaihau-atlas.github.io/atlas/

The committed `*.json` candidates are the source of truth. Deterministic CI
renders them with the Archify version pinned in `.archify-version`; the HTML is
generated, never committed. Edit the candidate, not the page.

| Diagram | Candidate | Shows |
| --- | --- | --- |
| [Atlas data pipeline](https://dauphaihau-atlas.github.io/atlas/atlas-data-pipeline.html) | `atlas-data-pipeline.architecture.json` | End-to-end OpenBible import through schema v9 artifacts (startup summaries, lazy details/references, facets) to the static-export atlas runtime |
| [Build workflow](https://dauphaihau-atlas.github.io/atlas/build-workflow.html) | `build-workflow.workflow.json` | Build-time workflow: pinned snapshot → adapter/versification → PlacesSource → validation → schema v9 artifacts → static export |
| [Runtime load](https://dauphaihau-atlas.github.io/atlas/runtime-load.html) | `runtime-load.sequence.json` | Browser sequence: manifest v9 → startup summaries/facets → filtered map render → lazy place-details and references |
| [Map composition](https://dauphaihau-atlas.github.io/atlas/map-composition.html) | `map-composition.architecture.json` | Atlas shell, static dataset boundary, MapCanvas, MapLibre sources/layers, and the data-sources sheet |
| [Source model](https://dauphaihau-atlas.github.io/atlas/source-model.html) | `source-model.erd.json` | Schema v9 source-model ERD for places, modern sites, identifications, books, references, journeys, and eras; no traditions |

`.github/workflows/diagrams.yml` renders every `docs/**/diagrams/*.json` on a
`production` push, gates on `--browser-check`, and builds the Pages index.
Local Archify authoring workspaces stay in `.archify/`, which is gitignored.
