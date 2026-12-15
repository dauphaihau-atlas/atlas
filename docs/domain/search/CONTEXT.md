# Atlas Search

Atlas Search owns discovery across places and journeys: query normalization and ranked matching by name, alternative name, and journey stop.

## Language

**Search Query**:
The text a person enters to find atlas content.
_Avoid_: Filter, command

**Search Result**:
One ranked match returned for a Search Query, carrying its domain type and target.
_Avoid_: Hit, item

**Result Kind**:
The domain a Search Result belongs to: place or journey.
_Avoid_: Category, type

## Relationships

- A **Search Query** returns zero or more Search Results.
- A **Search Result** has exactly one Result Kind: place or journey.
- Places match primary and alternative names; alternative-name matches are grouped separately from primary-name matches.
- Pending Places are searchable but never drawn on the map.
- Journeys match journey names and stop names.
- Vietnamese matching ignores diacritics, so an unaccented query still finds accented names.
- Place results rank by match band, reference count, tier, and name; journey results follow place results in the search palette.
- Search reads Places and Journeys and owns none of their data.
- Search does not resolve Bible citations or return Bible References in the MVP.
- Selecting a result opens the place panel or focuses the journey on the map.
