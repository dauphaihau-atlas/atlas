import type { PendingPlace } from '../pending/pending-types';
import type { PlaceCategory, PlaceFeature } from '../places/places-types';

export type PlaceSearchResult =
  | {
    kind: 'mapped';
    slug: string;
    name: string;
    category: PlaceCategory;
    feature: PlaceFeature;
  }
  | {
    kind: 'pending';
    slug: string;
    name: string;
    category: PlaceCategory;
    place: PendingPlace;
  };

/**
 * Case- and diacritic-insensitive search key. Vietnamese `đ` does not decompose
 * under NFD, so map it to `d` explicitly.
 */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/gu, '')
    .replace(/đ/gu, 'd')
    .replace(/Đ/gu, 'D')
    .toLowerCase()
    .replace(/\s+/gu, ' ')
    .trim();
}

export function searchPlaces(
  query: string,
  places: PlaceFeature[] | undefined,
  pending: PendingPlace[] | undefined,
  limit = 8,
): PlaceSearchResult[] {
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) {
    return [];
  }

  const mapped: PlaceSearchResult[] = (places ?? [])
    .filter((feature) => (
      normalizeSearchText(feature.properties.name).includes(normalizedQuery)
    ))
    .map((feature) => ({
      kind: 'mapped' as const,
      slug: feature.properties.slug,
      name: feature.properties.name,
      category: feature.properties.category,
      feature,
    }));

  const unlocated: PlaceSearchResult[] = (pending ?? [])
    .filter((place) => (
      normalizeSearchText(place.name).includes(normalizedQuery)
    ))
    .map((place) => ({
      kind: 'pending' as const,
      slug: place.slug,
      name: place.name,
      category: place.category,
      place,
    }));

  return [...mapped, ...unlocated].slice(0, limit);
}
