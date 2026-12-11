import { describe, expect, test } from 'vitest';

import type {
  PlaceCategory,
  PlaceConfidence,
  PlaceFeature,
} from '../places/places-types';
import { isPlaceFacetsRecord, toPlaceFacets } from './facets';
import {
  activeFilterCount,
  hasActiveFilters,
  parseFilters,
  serializeFilters,
} from './filter-url';
import { EMPTY_FILTERS, type AtlasFilters } from './filters-types';
import { countFilterOptions, selectAtlasPlaces } from './select-places';

type PlaceOptions = {
  confidence?: PlaceConfidence;
  types?: string[];
  primaryType?: string;
};

const DEFAULT_TYPES: Record<PlaceCategory, string[]> = {
  city: ['settlement'],
  region: ['region'],
  landmark: ['structure'],
  waterway: ['river'],
};

function place(
  slug: string,
  name: string,
  category: PlaceCategory,
  options: PlaceOptions = {},
): PlaceFeature {
  const {
    confidence = 'high',
    types = DEFAULT_TYPES[category],
    primaryType = types[0] ?? 'special',
  } = options;

  return {
    type: 'Feature',
    id: slug,
    geometry: { type: 'Point', coordinates: [35.2137, 31.7683] },
    properties: {
      slug,
      name,
      category,
      types,
      primaryType,
      tier: 1,
      identification: {
        id: `identification-${slug}`,
        modernSiteId: `site-${slug}`,
        status: 'identified',
        confidence,
      },
    },
  };
}

const places: PlaceFeature[] = [
  place('jerusalem', 'Giê-ru-sa-lem', 'city'),
  place('jericho', 'Giê-ri-cô', 'city', { confidence: 'medium' }),
  place('nazareth', 'Na-xa-rét', 'city'),
  place('caesarea', 'Sê-sa-rê', 'landmark', {
    confidence: 'low',
    types: ['fortification'],
  }),
  place('eden', 'Ê-đen', 'region', { confidence: 'uncertain' }),
];

const facets = toPlaceFacets({
  jerusalem: { bookIds: ['gen', 'isa'], testaments: ['old'], referenceCount: 2 },
  jericho: { bookIds: ['gen'], testaments: ['old'], referenceCount: 1 },
  nazareth: { bookIds: ['mat'], testaments: ['new'], referenceCount: 1 },
  caesarea: { bookIds: ['acts'], testaments: ['new'], referenceCount: 1 },
});

describe('parseFilters', () => {
  test('returns empty types when no params are present', () => {
    expect(parseFilters(new URLSearchParams())).toEqual({ types: [] });
  });

  test('ignores invalid dimension values but keeps unknown types', () => {
    const parsed = parseFilters(new URLSearchParams(
      'testament=ancient&book=&confidence=certain&type=bogus&unknown=1',
    ));

    expect(parsed).toEqual({ types: ['bogus'] });
  });

  test('dedupes repeated types', () => {
    const parsed = parseFilters(new URLSearchParams(
      'type=settlement,spring,settlement',
    ));

    expect(parsed.types).toEqual(['settlement', 'spring']);
  });

  test('round trips canonical raw types', () => {
    expect(parseFilters(new URLSearchParams('type=settlement,spring')).types)
      .toEqual(['settlement', 'spring']);
  });

  test('keeps an unknown raw type', () => {
    expect(parseFilters(new URLSearchParams('type=cave')).types).toEqual(['cave']);
  });
});

describe('serializeFilters', () => {
  test('emits only the four filter keys with types sorted alphabetically', () => {
    const filters: AtlasFilters = {
      testament: 'new',
      bookId: 'mat',
      confidence: 'low',
      types: ['spring', 'settlement'],
    };

    expect(serializeFilters(filters).toString())
      .toBe('testament=new&book=mat&confidence=low&type=settlement%2Cspring');
  });

  test('omits unset dimensions', () => {
    expect(serializeFilters(EMPTY_FILTERS).toString()).toBe('');
  });

  test('round trips through parseFilters', () => {
    const filters: AtlasFilters = {
      testament: 'old',
      bookId: 'gen',
      confidence: 'high',
      types: ['region', 'spring'],
    };
    const serialized = serializeFilters(filters);

    expect(parseFilters(serialized)).toEqual(filters);
  });
});

describe('filter activity', () => {
  test('reports no active filters for empty filters', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(activeFilterCount(EMPTY_FILTERS)).toBe(0);
  });

  test('counts dimensions, not type values', () => {
    const filters: AtlasFilters = {
      testament: 'old',
      confidence: 'high',
      types: ['settlement', 'region'],
    };

    expect(hasActiveFilters(filters)).toBe(true);
    expect(activeFilterCount(filters)).toBe(3);
  });
});

describe('toPlaceFacets', () => {
  test('returns undefined without an artifact', () => {
    expect(toPlaceFacets(undefined)).toBeUndefined();
  });

  test('converts book ids, testaments and reference counts to sets', () => {
    expect(facets?.get('jerusalem')?.bookIds).toEqual(new Set(['gen', 'isa']));
    expect(facets?.get('jerusalem')?.testaments).toEqual(new Set(['old']));
    expect(facets?.get('jerusalem')?.referenceCount).toBe(2);
    expect(facets?.get('nazareth')?.bookIds).toEqual(new Set(['mat']));
    expect(facets?.get('nazareth')?.testaments).toEqual(new Set(['new']));
  });

  test('leaves places without references out of the map', () => {
    expect(facets?.has('eden')).toBe(false);
  });
});

describe('isPlaceFacetsRecord', () => {
  test('accepts the generated artifact shape', () => {
    expect(isPlaceFacetsRecord({
      jerusalem: { bookIds: ['gen'], testaments: ['old'], referenceCount: 1 },
    })).toBe(true);
  });

  test('rejects malformed facets', () => {
    expect(isPlaceFacetsRecord(null)).toBe(false);
    expect(isPlaceFacetsRecord([])).toBe(false);
    expect(isPlaceFacetsRecord({
      jerusalem: { bookIds: ['gen'], testaments: ['ancient'], referenceCount: 1 },
    })).toBe(false);
    expect(isPlaceFacetsRecord({
      jerusalem: { bookIds: ['gen'], testaments: ['old'], referenceCount: -1 },
    })).toBe(false);
  });
});

describe('selectAtlasPlaces', () => {
  test('returns an empty list without places', () => {
    expect(selectAtlasPlaces(undefined, EMPTY_FILTERS)).toEqual([]);
    expect(selectAtlasPlaces([], EMPTY_FILTERS)).toEqual([]);
  });

  test('ORs raw types and preserves input order', () => {
    const selected = selectAtlasPlaces(places, {
      types: ['fortification', 'region'],
    }, { facets });

    expect(selected.map((feature) => feature.properties.slug))
      .toEqual(['caesarea', 'eden']);
  });

  test('ANDs types with confidence', () => {
    const selected = selectAtlasPlaces(places, {
      confidence: 'medium',
      types: ['settlement'],
    }, { facets });

    expect(selected.map((feature) => feature.properties.slug)).toEqual(['jericho']);
  });

  test('matches when any of a place\'s types is selected', () => {
    const mixed = place('mixed', 'Mixed', 'city', {
      types: ['settlement', 'special'],
      primaryType: 'settlement',
    });

    expect(selectAtlasPlaces([mixed], { types: ['spring', 'settlement'] })
      .map((feature) => feature.properties.slug)).toEqual(['mixed']);
    expect(selectAtlasPlaces([mixed], { types: ['spring'] })).toEqual([]);
  });

  test('requires facet membership for testament and book filters', () => {
    expect(selectAtlasPlaces(places, { testament: 'old', types: ['settlement'] }, { facets })
      .map((feature) => feature.properties.slug)).toEqual(['jerusalem', 'jericho']);
    expect(selectAtlasPlaces(places, { bookId: 'mat', types: [] }, { facets })
      .map((feature) => feature.properties.slug)).toEqual(['nazareth']);
  });

  test('returns nothing for facet filters without facets', () => {
    expect(selectAtlasPlaces(places, { testament: 'old', types: [] })).toEqual([]);
  });

  test('composes journey and query filters', () => {
    const selected = selectAtlasPlaces(places, { types: ['settlement'] }, {
      facets,
      journeySlugs: new Set(['jerusalem', 'caesarea']),
      query: '  GIE-RU ',
    });

    expect(selected.map((feature) => feature.properties.slug)).toEqual(['jerusalem']);
  });

  test('filters waterway places by raw type', () => {
    const jordan = place('jordan', 'Jordan', 'waterway', { types: ['river'] });

    const selected = selectAtlasPlaces([...places, jordan], {
      types: ['river'],
    });

    expect(selected.map((feature) => feature.properties.slug)).toEqual(['jordan']);
  });

  test('query matches alternative names', () => {
    const jordan = place('jordan', 'Jordan', 'waterway', { types: ['river'] });
    jordan.properties.alternativeNames = ['Yarden'];

    const selected = selectAtlasPlaces([jordan], EMPTY_FILTERS, { query: 'yarden' });

    expect(selected.map((feature) => feature.properties.slug)).toEqual(['jordan']);
  });
});

describe('countFilterOptions', () => {
  test('counts each section with its own selection cleared', () => {
    const filters: AtlasFilters = {
      testament: 'old',
      confidence: 'high',
      types: ['settlement'],
    };
    const counts = countFilterOptions(places, filters, { facets });

    expect(counts.total).toBe(1);
    expect(counts.types).toEqual({
      settlement: 1,
      fortification: 0,
      region: 0,
    });
    expect(counts.confidences).toEqual({
      high: 1,
      medium: 1,
      low: 0,
      uncertain: 0,
    });
    expect(counts.testaments).toEqual({ old: 1, new: 1 });
    expect(counts.books).toEqual({ gen: 1, isa: 1 });
  });

  test('ignores the type filter when counting other types', () => {
    const counts = countFilterOptions(places, {
      testament: 'old',
      confidence: 'high',
      types: ['fortification'],
    }, { facets });

    expect(counts.total).toBe(0);
    expect(counts.types.settlement).toBe(1);
    expect(counts.types.fortification).toBe(0);
  });

  test('clears the book selection for book counts', () => {
    const counts = countFilterOptions(places, { bookId: 'mat', types: [] }, { facets });

    expect(counts.total).toBe(1);
    expect(counts.types).toEqual({
      settlement: 1,
      fortification: 0,
      region: 0,
    });
    expect(counts.confidences).toEqual({
      high: 1, medium: 0, low: 0, uncertain: 0,
    });
    expect(counts.testaments).toEqual({ old: 0, new: 1 });
    expect(counts.books).toEqual({
      gen: 2,
      isa: 1,
      mat: 1,
      acts: 1,
    });
  });

  test('clears only the counted dimension when every filter is active', () => {
    const counts = countFilterOptions(places, {
      testament: 'old',
      bookId: 'gen',
      confidence: 'high',
      types: ['settlement'],
    }, { facets });

    expect(counts.total).toBe(1);
    expect(counts.types).toEqual({
      settlement: 1,
      fortification: 0,
      region: 0,
    });
    expect(counts.confidences).toEqual({
      high: 1, medium: 1, low: 0, uncertain: 0,
    });
    expect(counts.testaments).toEqual({ old: 1, new: 0 });
    expect(counts.books).toEqual({ gen: 1, isa: 1 });
  });

  test('returns zero counts for facet sections without facets', () => {
    const counts = countFilterOptions(places, { bookId: 'mat', types: [] });

    expect(counts.total).toBe(0);
    expect(counts.types).toEqual({
      settlement: 0,
      fortification: 0,
      region: 0,
    });
    expect(counts.confidences).toEqual({
      high: 0,
      medium: 0,
      low: 0,
      uncertain: 0,
    });
    expect(counts.testaments).toEqual({ old: 0, new: 0 });
    expect(counts.books).toEqual({});
  });

  test('handles missing places', () => {
    const counts = countFilterOptions(undefined, EMPTY_FILTERS);

    expect(counts.total).toBe(0);
    expect(counts.types).toEqual({});
  });
});
