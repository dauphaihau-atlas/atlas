import type { BookTestament } from '../books/books-types';
import type {
  PlaceConfidence,
  PlaceFeature,
} from '../places/places-types';
import { normalizeSearchText } from '../search/search';
import type { PlaceFacets } from './facets';
import type { AtlasFilters } from './filters-types';

export type FilterContext = {
  facets?: PlaceFacets;
  journeySlugs?: ReadonlySet<string>;
  query?: string;
};

export type FilterCounts = {
  total: number;
  types: Record<string, number>;
  confidences: Record<PlaceConfidence, number>;
  testaments: Record<BookTestament, number>;
  books: Record<string, number>;
};

export function selectAtlasPlaces(
  places: readonly PlaceFeature[] | undefined,
  filters: AtlasFilters,
  context: FilterContext = {},
): PlaceFeature[] {
  if (!places || places.length === 0) {
    return [];
  }

  const facets = context.facets;

  if (!facets && (filters.testament || filters.bookId)) {
    return [];
  }

  const types = filters.types.length > 0
    ? new Set(filters.types)
    : undefined;
  const journeySlugs = context.journeySlugs;
  const query = normalizeSearchText(context.query ?? '');

  return places.filter((place) => {
    const properties = place.properties;

    if (
      types
      && !properties.types.some((type) => types.has(type))
    ) {
      return false;
    }

    if (filters.confidence && properties.identification.confidence !== filters.confidence) {
      return false;
    }

    if (filters.testament || filters.bookId) {
      const facet = facets?.get(properties.slug);

      if (!facet) {
        return false;
      }

      if (filters.testament && !facet.testaments.has(filters.testament)) {
        return false;
      }

      if (filters.bookId && !facet.bookIds.has(filters.bookId)) {
        return false;
      }
    }

    if (journeySlugs && !journeySlugs.has(properties.slug)) {
      return false;
    }

    if (
      query
      && !normalizeSearchText(properties.name).includes(query)
      && !(properties.alternativeNames ?? []).some(
        (alternativeName) => normalizeSearchText(alternativeName).includes(query),
      )
    ) {
      return false;
    }

    return true;
  });
}

export function countFilterOptions(
  places: readonly PlaceFeature[] | undefined,
  filters: AtlasFilters,
  context: FilterContext = {},
): FilterCounts {
  const counts: FilterCounts = {
    total: 0,
    types: {},
    confidences: {
      high: 0, medium: 0, low: 0, uncertain: 0,
    },
    testaments: { old: 0, new: 0 },
    books: {},
  };

  const allPlaces = places ?? [];

  if (allPlaces.length === 0) {
    return counts;
  }

  for (const place of allPlaces) {
    for (const type of place.properties.types) {
      counts.types[type] ??= 0;
    }
  }

  const facets = context.facets;

  if (!facets && (filters.testament || filters.bookId)) {
    return counts;
  }

  const types = filters.types.length > 0
    ? new Set(filters.types)
    : undefined;
  const journeySlugs = context.journeySlugs;
  const query = normalizeSearchText(context.query ?? '');

  for (const place of allPlaces) {
    const properties = place.properties;
    const typeMatch = !types || properties.types.some((type) => types.has(type));
    const confidenceMatch = !filters.confidence
      || properties.identification.confidence === filters.confidence;
    const journeyMatch = !journeySlugs || journeySlugs.has(properties.slug);
    const queryMatch = !query
      || normalizeSearchText(properties.name).includes(query)
      || (properties.alternativeNames ?? []).some(
        (alternativeName) => normalizeSearchText(alternativeName).includes(query),
      );

    if (!journeyMatch || !queryMatch) {
      continue;
    }

    const facet = facets?.get(properties.slug);
    const testamentMatch = !filters.testament
      || facet?.testaments.has(filters.testament) === true;
    const bookMatch = !filters.bookId
      || facet?.bookIds.has(filters.bookId) === true;

    if (typeMatch && confidenceMatch && testamentMatch && bookMatch) {
      counts.total += 1;
    }

    if (confidenceMatch && testamentMatch && bookMatch) {
      for (const type of properties.types) {
        counts.types[type] += 1;
      }
    }

    if (typeMatch && testamentMatch && bookMatch) {
      counts.confidences[properties.identification.confidence] += 1;
    }

    if (!facet) {
      continue;
    }

    if (typeMatch && confidenceMatch && bookMatch) {
      for (const testament of facet.testaments) {
        counts.testaments[testament] += 1;
      }
    }

    if (typeMatch && confidenceMatch && testamentMatch) {
      for (const bookId of facet.bookIds) {
        counts.books[bookId] = (counts.books[bookId] ?? 0) + 1;
      }
    }
  }

  return counts;
}
