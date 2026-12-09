import type { PlacesSource } from '../../schema';
import { BOOKS } from '../../sources/books';
import { PLACE_CONTEXTS } from '../../sources/contexts';
import { JOURNEY_ERAS } from '../../sources/eras';
import { JOURNEYS } from '../../sources/journeys';
import { MODERN_SITE_NAMES_VI, PLACE_NAMES_VI } from '../../sources/place-names.vi';
import { openBibleToPlacesSource } from './adapter';
import { loadOpenBibleSnapshot } from './snapshot';

export { openBibleToPlacesSource } from './adapter';
export { loadOpenBibleSnapshot, readOpenBibleLock } from './snapshot';
export type { OpenBibleLock } from './snapshot';

type NamedRecord = { name: { en: string; vi?: string } };

/**
 * Attach Vietnamese display names from an editorial overlay.
 *
 * Unknown overlay keys fail loudly so a snapshot bump cannot silently drop
 * translations; records without an entry keep the English fallback.
 */
export function applyNameOverlay<T extends NamedRecord>(
  records: readonly T[],
  overlay: Readonly<Record<string, string>>,
  key: (record: T) => string,
  label: string,
): T[] {
  const known = new Set(records.map(key));
  const stale = Object.keys(overlay).filter((id) => !known.has(id));
  if (stale.length > 0) {
    throw new Error(
      `${label} name overlay references unknown ids: ${stale.join(', ')}`,
    );
  }

  return records.map((record) => {
    const vi = overlay[key(record)];
    return vi === undefined ? record : { ...record, name: { ...record.name, vi } };
  });
}

/** Load the pinned OpenBible snapshot and attach the editorial books and journeys. */
export async function loadPlacesSource(
  options: {
    cacheDir?: string;
    fetch?: typeof fetch;
    log?: (message: string) => void;
  } = {},
): Promise<PlacesSource> {
  const base = openBibleToPlacesSource(await loadOpenBibleSnapshot(options));

  return {
    ...base,
    places: applyNameOverlay(
      base.places.map((place) => {
        const context = PLACE_CONTEXTS[place.slug];

        return context
          ? {
            ...place,
            biblicalContext: context.summary,
            keyReferenceIds: context.keyReferenceIds,
          }
          : place;
      }),
      PLACE_NAMES_VI,
      (place) => place.slug,
      'place',
    ),
    modernSites: applyNameOverlay(
      base.modernSites,
      MODERN_SITE_NAMES_VI,
      (site) => site.id,
      'modern site',
    ),
    books: BOOKS,
    journeyEras: JOURNEY_ERAS,
    journeys: JOURNEYS,
  };
}
