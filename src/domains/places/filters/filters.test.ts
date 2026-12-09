import { describe, expect, test } from 'vitest';

import type { PlaceCategory, PlaceConfidence, PlaceFeature } from '../places/places-types';
import { isPlaceFacetsRecord, toPlaceFacets } from './facets';
import {
  activeFilterCount,
  hasActiveFilters,
  parseFilters,
  serializeFilters,
} from './filter-url';
import { EMPTY_FILTERS, type AtlasFilters } from './filters-types';
import { countFilterOptions, selectAtlasPlaces } from './select-places';

function place(
  slug: string,
  name: string,
  category: PlaceCategory,
  confidence: PlaceConfidence = 'high',
): PlaceFeature {
  return {
    type: 'Feature',
    id: slug,
    geometry: { type: 'Point', coordinates: [35.2137, 31.7683] },
    properties: {
      slug,
      name,
      category,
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
  place('jerusalem', 'Giê-ru-sa-lem', 'city', 'high'),
  place('jericho', 'Giê-ri-cô', 'city', 'medium'),
  place('nazareth', 'Na-xa-rét', 'city', 'high'),
  place('caesarea', 'Sê-sa-rê', 'landmark', 'low'),
  place('eden', 'Ê-đen', 'region', 'uncertain'),
];

const facets = toPlaceFacets({
  jerusalem: { bookIds: ['gen', 'isa'], testaments: ['old'], referenceCount: 2 },
  jericho: { bookIds: ['gen'], testaments: ['old'], referenceCount: 1 },
  nazareth: { bookIds: ['mat'], testaments: ['new'], referenceCount: 1 },
  caesarea: { bookIds: ['acts'], testaments: ['new'], referenceCount: 1 },
});

describe('parseFilters', () => {
  test('returns empty categories when no params are present', () => {
    expect(parseFilters(new URLSearchParams())).toEqual({ categories: [] });
  });

  test('ignores invalid and unknown values', () => {
    const parsed = parseFilters(new URLSearchParams(
      'testament=ancient&book=&confidence=certain&type=bogus&unknown=1',
    ));

    expect(parsed).toEqual({ categories: [] });
  });

  test('dedupes categories into canonical order', () => {
    const parsed = parseFilters(new URLSearchParams(
      'type=landmark,city,region,city,city',
    ));

    expect(parsed.categories).toEqual(['city', 'region', 'landmark']);
  });
});

describe('serializeFilters', () => {
  test('emits only the four filter keys with categories in canonical order', () => {
    const filters: AtlasFilters = {
      testament: 'new',
      bookId: 'mat',
      confidence: 'low',
      categories: ['landmark', 'city'],
    };

    expect(serializeFilters(filters).toString())
      .toBe('testament=new&book=mat&confidence=low&type=city%2Clandmark');
  });

  test('omits unset dimensions', () => {
    expect(serializeFilters(EMPTY_FILTERS).toString()).toBe('');
  });

  test('round trips through parseFilters', () => {
    const filters: AtlasFilters = {
      testament: 'old',
      bookId: 'gen',
      confidence: 'high',
      categories: ['region', 'landmark'],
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

  test('counts dimensions, not category values', () => {
    const filters: AtlasFilters = {
      testament: 'old',
      confidence: 'high',
      categories: ['city', 'region'],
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

  test('ORs categories and preserves input order', () => {
    const selected = selectAtlasPlaces(places, {
      categories: ['landmark', 'region'],
    }, { facets });

    expect(selected.map((feature) => feature.properties.slug))
      .toEqual(['caesarea', 'eden']);
  });

  test('ANDs categories with confidence', () => {
    const selected = selectAtlasPlaces(places, {
      confidence: 'medium',
      categories: ['city'],
    }, { facets });

    expect(selected.map((feature) => feature.properties.slug)).toEqual(['jericho']);
  });

  test('requires facet membership for testament and book filters', () => {
    expect(selectAtlasPlaces(places, { testament: 'old', categories: ['city'] }, { facets })
      .map((feature) => feature.properties.slug)).toEqual(['jerusalem', 'jericho']);
    expect(selectAtlasPlaces(places, { bookId: 'mat', categories: [] }, { facets })
      .map((feature) => feature.properties.slug)).toEqual(['nazareth']);
  });

  test('returns nothing for facet filters without facets', () => {
    expect(selectAtlasPlaces(places, { testament: 'old', categories: [] })).toEqual([]);
  });

  test('composes journey and query filters', () => {
    const selected = selectAtlasPlaces(places, { categories: ['city'] }, {
      facets,
      journeySlugs: new Set(['jerusalem', 'caesarea']),
      query: '  GIE-RU ',
    });

    expect(selected.map((feature) => feature.properties.slug)).toEqual(['jerusalem']);
  });

  test('filters waterway places', () => {
    const jordan = place('jordan', 'Jordan', 'waterway');

    const selected = selectAtlasPlaces([...places, jordan], {
      categories: ['waterway'],
    });

    expect(selected.map((feature) => feature.properties.slug)).toEqual(['jordan']);
  });

  test('query matches alternative names', () => {
    const jordan = place('jordan', 'Jordan', 'waterway');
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
      categories: ['city'],
    };
    const counts = countFilterOptions(places, filters, { facets });

    expect(counts.total).toBe(1);
    expect(counts.categories).toEqual({
      city: 1, region: 0, landmark: 0, waterway: 0, 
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

  test('clears the book selection for book counts', () => {
    const counts = countFilterOptions(places, { bookId: 'mat', categories: [] }, { facets });

    expect(counts.total).toBe(1);
    expect(counts.categories).toEqual({
      city: 1, region: 0, landmark: 0, waterway: 0, 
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
      categories: ['city'],
    }, { facets });

    expect(counts.total).toBe(1);
    expect(counts.categories).toEqual({
      city: 1, region: 0, landmark: 0, waterway: 0, 
    });
    expect(counts.confidences).toEqual({
      high: 1, medium: 1, low: 0, uncertain: 0,
    });
    expect(counts.testaments).toEqual({ old: 1, new: 0 });
    expect(counts.books).toEqual({ gen: 1, isa: 1 });
  });

  test('returns zero counts for facet sections without facets', () => {
    const counts = countFilterOptions(places, { bookId: 'mat', categories: [] });

    expect(counts.total).toBe(0);
    expect(counts.categories).toEqual({
      city: 0, region: 0, landmark: 0, waterway: 0, 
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
    expect(counts.categories).toEqual({
      city: 0, region: 0, landmark: 0, waterway: 0, 
    });
  });
});
