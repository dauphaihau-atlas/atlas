# Atlas Bible References

Atlas Bible References owns the link between Scripture passages and the places they mention, including the Catholic canon, editions, and verse numbering.

## Language

**Catholic Canon**:
The 73-book canon Atlas supports: 46 Old Testament books including the Deuterocanon, and 27 New Testament books.
_Avoid_: Scripture list, canon selector

**Book**:
One of the 73 books of the Catholic Canon. The Letter of Jeremiah belongs to Baruch, Susanna and Bel belong to Daniel, and the Greek additions belong to Esther.
_Avoid_: Scroll, text

**Book Name**:
The canonical name of a Book in one language, curated from that locale's Catholic Bible.
_Avoid_: Title, label

**Book Abbreviation**:
The short form of a Book's name used to render references compactly in one locale.
_Avoid_: Alias, code

**Edition**:
A published Catholic Bible whose chapter and verse numbering defines how Atlas identifies a passage.
_Avoid_: Translation, version

**Bible Reference**:
The display of a passage in one Edition: book, chapter, and verse range in that Edition's numbering.
_Avoid_: Citation, quote, scripture link

**Canonical Source Reference**:
The structured OSIS book/chapter/verse reference stored from an imported Dataset, before edition mapping.
_Avoid_: Raw reference, source string

**Edition Display Reference**:
The rendering of a Canonical Source Reference in one Edition's book and verse numbering.
_Avoid_: Mapping row, converted reference

**Verse Range**:
A contiguous span of verses within one chapter that a Bible Reference covers.
_Avoid_: Selection, excerpt

**Place Mention**:
The association between a Bible Reference and a Place that the passage names.
_Avoid_: Tag, backlink

## Relationships

- Atlas models exactly one canon; every **Book** belongs to the Catholic Canon.
- Each **Book** has one **Book Name** per locale; each locale has **Book Abbreviations** used in compact reference display. No reference-query parsing exists in the MVP.
- The English display **Edition** is NABRE; KPV is the Vietnamese Catholic **Edition** for display, and both are derived from the canonical source references by an edition mapping rather than a re-import.
- Each locale displays its own **Edition** numbering.
- OpenBible references are the only imported references; there is no editorial reference set.
- Imported references are **Canonical Source References** in OpenBible's ESV/OSIS numbering; they are not tied to a Catholic **Edition**.
- A **Bible Reference** is an **Edition Display Reference**: a **Canonical Source Reference** mapped into NABRE or KPV numbering for display.
- OpenBible contributes no deuterocanonical references, and no editorial reference set exists to supply them, so deuterocanonical **Bible References** are absent from the atlas rather than authored.
- A **Bible Reference** belongs to exactly one **Edition**, one **Book**, one chapter, and one **Verse Range**.
- A **Bible Reference** has one or more **Place Mentions**, and each references exactly one **Place**.
- Atlas stores and displays references, not verse text.
- An imported passage yields one **Bible Reference** per published **Verse Range**; ranges are never split into individual verse rows.
- Bible References are derived from OpenBible's ancient place records: every verse cited by an ancient record becomes a reference whose **Place Mentions** are the Places that cite it. There is no name matching or editorial review queue.
- A **Place Mention** that matches no **Place** is not imported and is never attached to the nearest Place.
- Journeys cite no Bible References in the MVP; every Journey has an empty `referenceIds` list.
- Book and testament filters narrow the place list by the books that mention each place; references themselves are browsed in the place detail panel, grouped by book and chapter.
