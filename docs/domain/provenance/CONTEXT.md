# Atlas Provenance

Atlas Provenance owns where imported facts come from and the attribution those sources require.

## Language

**Dataset**:
An external collection Atlas imports facts from, grouped by the snapshots taken of it.
_Avoid_: Source, provider, feed

**Dataset Snapshot**:
A pinned revision of a Dataset, fetched at import time with a recorded checksum, the License in force, and its Attribution.
_Avoid_: Dump, copy, archive

**Dataset Record**:
The stable identifier of a fact inside a Dataset.
_Avoid_: Source id, external id, row id

**Source**:
The citation of a Dataset Record that supports a specific fact, such as an Identification, a Place Name, or a Bible Reference.
_Avoid_: Reference, link, credit

**Attribution**:
The credit a Dataset's license requires Atlas to display.
_Avoid_: Credit line, footer text

**License**:
The terms governing use and redistribution of a Dataset.
_Avoid_: Terms, copyright

## Relationships

- A **Dataset** has one or more **Dataset Snapshots**, never a single license of its own.
- A **Dataset Snapshot** pins one revision, records its checksum, and carries exactly one **License** and one **Attribution**.
- Atlas fetches a **Dataset Snapshot** on demand; raw files are not stored in the repository or in the product database.
- A **Source** cites exactly one **Dataset Record** and supports exactly one fact.
- Every imported **Identification**, imported **Place Name**, and **Bible Reference** is supported by at least one **Source**; editorial Vietnamese names and place contexts are Atlas content.
- An **Attribution** appears in the About sheet's data section, on place source displays, and in the map's tile attribution control.
- Atlas does not claim that facts from different **Datasets** share the same **License**.
- The OpenBible.info Bible-Geocoding-Data **Dataset** is the only **Dataset** contributing imported places, modern sites, identifications, imported place names, and Bible references. Books, Vietnamese place-name overlays, place contexts, journey eras, and journeys are editorial content, not **Dataset** facts; traditions is not part of the model.
- That **Dataset** is pinned at commit `7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f` (2021-11-01); its **License** is CC BY 4.0.
- Coordinates in that snapshot derived from OpenStreetMap remain under ODbL 1.0, which is recorded and attributed separately from the dataset's CC BY 4.0.
- The atlas serves an About sheet, opened from the header, whose data section carries the OpenBible and OpenStreetMap **Attributions**.
