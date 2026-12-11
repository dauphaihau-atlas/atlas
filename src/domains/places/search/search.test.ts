import { describe, expect, test } from 'vitest';

import type { PendingPlace } from '../pending/pending-types';
import type { PlaceFeature } from '../places/places-types';
import type { PlaceSearchResult } from './search';
import { normalizeSearchText, searchPlaces } from './search';

type MappedPlaceSearchResult = Extract<PlaceSearchResult, { kind: 'mapped' }>;

type PlaceOptions = {
  alternativeNames?: string[];
  tier?: PlaceFeature['properties']['tier'];
  modernSiteId?: string;
};

function place(
  slug: string,
  name: string,
  category: PlaceFeature['properties']['category'],
  options: PlaceOptions = {},
): PlaceFeature {
  const {
    alternativeNames,
    tier = 1,
    modernSiteId = `site-${slug}`,
  } = options;

  return {
    type: 'Feature',
    id: slug,
    geometry: { type: 'Point', coordinates: [35.2137, 31.7683] },
    properties: {
      slug,
      name,
      category,
      types: [category === 'city' ? 'settlement' : category],
      primaryType: category === 'city' ? 'settlement' : category,
      tier,
      identification: {
        id: `identification-${slug}`,
        modernSiteId,
        status: 'identified',
        confidence: 'high',
      },
      ...(alternativeNames ? { alternativeNames } : {}),
    },
  };
}

function expectMapped(
  result: PlaceSearchResult | undefined,
): MappedPlaceSearchResult {
  if (!result || result.kind !== 'mapped') {
    throw new Error('expected a mapped search result');
  }

  return result;
}

const places = [
  place('jerusalem', 'Giê-ru-sa-lem', 'city'),
  place('jericho', 'Jericho', 'city'),
  place('nazareth', 'Nazareth', 'city'),
];

const pending: PendingPlace[] = [
  {
    slug: 'eden', name: 'Ê-đen', category: 'region', types: ['region'], primaryType: 'region', tier: 3,
  },
];

describe('normalizeSearchText', () => {
  test('strips Vietnamese diacritics and case', () => {
    expect(normalizeSearchText('Giê-ru-sa-lem')).toBe('gie-ru-sa-lem');
    expect(normalizeSearchText('  Ê-ĐEN ')).toBe('e-den');
  });
});

describe('searchPlaces', () => {
  test('ranks a primary-prefix match above an earlier alias match', () => {
    const dataset = [
      place('ariel', 'Ariel', 'city', { alternativeNames: ['Jerusalem'] }),
      place('jeruel', 'Jeruel', 'city'),
      place('jerusalem', 'Jerusalem', 'city'),
    ];
    const referenceCounts = new Map([
      ['jerusalem', 863],
      ['jeruel', 1],
      ['ariel', 3],
    ]);

    const slugs = searchPlaces('jeru', dataset, [], { referenceCounts })
      .map((result) => result.slug);

    expect(slugs).toEqual(['jerusalem', 'jeruel', 'ariel']);
  });

  test('breaks equal-band ties by reference count', () => {
    const dataset = [
      place('shiloh', 'Shiloh', 'city'),
      place('shiloh-ridge', 'Shiloh Ridge', 'city'),
    ];
    const referenceCounts = new Map([
      ['shiloh', 2],
      ['shiloh-ridge', 9],
    ]);

    const slugs = searchPlaces('shil', dataset, [], { referenceCounts })
      .map((result) => result.slug);

    expect(slugs).toEqual(['shiloh-ridge', 'shiloh']);
  });

  test('applies the limit after ranking so a primary match survives', () => {
    const aliases = Array.from({ length: 6 }, (_value, index) => (
      place(`alias-${index}`, `Alias ${index}`, 'city', {
        alternativeNames: ['Jerusalem'],
      })
    ));
    const dataset = [...aliases, place('jerusalem', 'Jerusalem', 'city')];

    const results = searchPlaces('jeru', dataset, [], { limit: 4 });

    expect(results).toHaveLength(4);
    expect(results[0]?.slug).toBe('jerusalem');
  });

  test('collapses same-site aliases into one canonical row', () => {
    const site = 'm66c5b8';
    const dataset = [
      place('jerusalem', 'Jerusalem', 'city', { modernSiteId: site }),
      place('ariel', 'Ariel', 'city', {
        modernSiteId: site,
        alternativeNames: ['Jerusalem'],
      }),
      place('salem', 'Salem', 'city', {
        modernSiteId: site,
        alternativeNames: ['Jerusalem'],
      }),
      place('zion', 'Zion', 'city', {
        modernSiteId: site,
        alternativeNames: ['Jerusalem'],
      }),
      place('city-of-david', 'City of David', 'city', {
        modernSiteId: 'mebf05c',
        alternativeNames: ['Jerusalem'],
      }),
      place('mount-zion', 'Mount Zion', 'city', {
        modernSiteId: 'm0252b4',
        alternativeNames: ['Jerusalem'],
      }),
    ];
    const referenceCounts = new Map([
      ['jerusalem', 863],
      ['ariel', 3],
      ['salem', 3],
      ['zion', 139],
      ['city-of-david', 40],
      ['mount-zion', 20],
    ]);

    const results = searchPlaces('jeru', dataset, [], { referenceCounts });
    const slugs = results.map((result) => result.slug);

    expect(slugs).toEqual(['jerusalem', 'city-of-david', 'mount-zion']);
    expect(slugs).not.toContain('ariel');
    expect(slugs).not.toContain('salem');
    expect(slugs).not.toContain('zion');

    const canonical = expectMapped(results[0]);

    expect(canonical.aliases).toEqual(['Zion', 'Ariel', 'Salem']);
    expect(canonical.matchedAlternativeName).toBeUndefined();

    expect(expectMapped(results[1]).matchedAlternativeName).toBe('Jerusalem');
    expect(expectMapped(results[2]).matchedAlternativeName).toBe('Jerusalem');
  });

  test('does not collapse unrelated records that share a site', () => {
    const site = 'old-city-gates';
    const dataset = [
      place('sheep-gate', 'Sheep Gate', 'landmark', { modernSiteId: site }),
      place('fish-gate', 'Fish Gate', 'landmark', { modernSiteId: site }),
      place('dung-gate', 'Dung Gate', 'landmark', { modernSiteId: site }),
    ];

    const results = searchPlaces('gate', dataset, []);
    const slugs = results.map((result) => result.slug);

    expect(slugs).toEqual(['dung-gate', 'fish-gate', 'sheep-gate']);
    expect(results.every((result) => (
      result.kind !== 'mapped' || result.aliases === undefined
    ))).toBe(true);
  });

  test('keeps alias metadata for an alias-only match', () => {
    const david = place('city-of-david', 'City of David', 'city', {
      alternativeNames: ['Jerusalem', 'Jeru City'],
    });

    const result = expectMapped(searchPlaces('JERU', [david], [])[0]);

    expect(result.slug).toBe('city-of-david');
    expect(result.primaryType).toBe('settlement');
    expect(result.matchedAlternativeName).toBe('Jerusalem');
    expect(result.aliases).toBeUndefined();
  });

  test('matches English names case-insensitively', () => {
    expect(searchPlaces('JERI', places, pending).map((result) => result.slug))
      .toEqual(['jericho']);
  });

  test('matches unaccented Vietnamese against a localized name', () => {
    expect(searchPlaces('gie-ru', places, pending).map((result) => result.slug))
      .toEqual(['jerusalem']);
  });

  test('ignores separators in the query and the name', () => {
    expect(searchPlaces('gieru', places, pending).map((result) => result.slug))
      .toEqual(['jerusalem']);
    expect(searchPlaces('gierusalem', places, pending).map((result) => result.slug))
      .toEqual(['jerusalem']);
  });

  test('matches alternative names case- and diacritic-insensitively', () => {
    const jordan = place('jordan', 'Jordan', 'waterway', {
      alternativeNames: ['Yarden', 'Sông Gio-đanh'],
    });

    expect(searchPlaces('yarden', [jordan], []).map((result) => result.slug))
      .toEqual(['jordan']);
    expect(searchPlaces('song gio-danh', [jordan], []).map((result) => result.slug))
      .toEqual(['jordan']);
    expect(searchPlaces('song gio danh', [jordan], []).map((result) => result.slug))
      .toEqual(['jordan']);
  });

  test('includes pending places and marks their kind', () => {
    const [result] = searchPlaces('e-den', places, pending);

    expect(result?.kind).toBe('pending');
    expect(result?.slug).toBe('eden');
  });

  test('returns nothing for an empty query', () => {
    expect(searchPlaces('   ', places, pending)).toEqual([]);
  });
});
