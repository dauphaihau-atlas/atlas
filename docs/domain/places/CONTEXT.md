# Atlas Places

Atlas Places owns biblical locations, their candidate identifications with modern sites, their names, and their presence on the atlas.

## Language

**Place**:
A biblical location shown on the atlas.
_Avoid_: Site, marker, point of interest

**Modern Site**:
A present-day location with coordinates that an Identification is matched against.
_Avoid_: Location, point, spot

**Identification**:
A proposed match between a Place and a Modern Site, carrying status and confidence.
_Avoid_: Location, match, coordinate

**Primary Identification**:
The highest-scoring Identification the adapter produces, used to position a Place on the map and in counts; other Identifications remain visible as candidates.
_Avoid_: Main point, display point, best match

**Identification Status**:
Whether a Place has an accepted Identification: identified, proposed, or pending.
_Avoid_: Verification flag, certainty

**Identification Confidence**:
How certain the atlas is that an Identification is correct: high, medium, low, or uncertain. The adapter derives it from OpenBible scores; it is not an editorial judgement.
_Avoid_: Accuracy score, certainty flag

**Pending Place**:
A Place with no accepted Identification; it stays browsable and searchable but is never drawn on the map.
_Avoid_: Unlocated marker, missing place

**Mapped Place**:
A Place with a Primary Identification; only Mapped Places are drawn and counted.
_Avoid_: Listed place, located place

**Place Name**:
A name for a Place in one language. Each Place has a primary localized name and optional untyped alternative names.
_Avoid_: Label, title

**Place Slug**:
The stable URL identifier of a Place, derived from its OpenBible record and frozen once the Place is published.
_Avoid_: Id, key, permalink

## Relationships

- Every **Place**, **Modern Site**, and **Identification** is imported from OpenBible; there is no editorial place layer and custom places are out of scope.
- **Place Names** come from OpenBible plus an editorial Vietnamese display overlay; unlisted places fall back to English.
- A **Place** has zero or more **Identifications**; at most one is the **Primary Identification**, which the adapter sets from the highest OpenBible score.
- A **Place** has no coordinates of its own; the **Modern Site** of an **Identification** carries them.
- A **Modern Site** is a single point; no radius or polygon is modeled.
- A **Modern Site** may be matched by many **Identifications** from different **Places**.
- A **Modern Site** has one **Source** for its coordinates.
- A **Place** with no **Identification** is a **Pending Place**.
- The map draws only the **Primary Identification**; a proposed one uses the uncertain style; the place detail lists every **Identification** with its status, confidence, and sources.
- A **Place** has one primary **Place Name** and may have many alternative names; names are not classified beyond primary versus alternative.
- Every name a **Dataset** publishes for a **Place** is imported as a **Place Name** with its **Source**.
- OpenBible publishes English names only. Vietnamese display names come from the editorial KPV overlay in `tools/data/src/sources/place-names.vi.ts`; places without an entry fall back to English.
- A **Place Slug** never changes after publication.
- Every imported **Place Name** is supported by a **Source**; editorial Vietnamese names are Atlas content.
- The atlas count reports **Mapped Places** only.
- A **Place** may be linked from many **Bible References** and appear as a stop on many **Journeys**.
- Every **Identification** is supported by at least one **Source**.
- The adapter assigns an identified **Identification Status** to high **Identification Confidence** and proposed to medium or low; no editorial override exists.
- **Tier** is an adapter default for display priority, not a historical or editorial claim.
