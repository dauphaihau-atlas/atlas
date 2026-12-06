import { describe, expect, test } from 'vitest';

import type { PendingPlace } from '../pending/pending-types';
import type { PlaceFeature } from '../places/places-types';
import { normalizeSearchText, searchPlaces } from './search';

function place(
  slug: string,
  name: string,
  category: PlaceFeature['properties']['category'],
  alternativeNames?: string[],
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
        confidence: 'high',
      },
      identifications: [
        {
          id: `identification-${slug}`,
          modernSiteId: `site-${slug}`,
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
      identificationCount: 1,
      ...(alternativeNames ? { alternativeNames } : {}),
    },
  };
}

const places = [
  place('jerusalem', 'Giê-ru-sa-lem', 'city'),
  place('jericho', 'Jericho', 'city'),
  place('nazareth', 'Nazareth', 'city'),
];

const pending: PendingPlace[] = [
  {
    slug: 'eden', name: 'Ê-đen', category: 'region', tier: 3,
  },
];

describe('normalizeSearchText', () => {
  test('strips Vietnamese diacritics and case', () => {
    expect(normalizeSearchText('Giê-ru-sa-lem')).toBe('gie-ru-sa-lem');
    expect(normalizeSearchText('  Ê-ĐEN ')).toBe('e-den');
  });
});

describe('searchPlaces', () => {
  test('matches English names case-insensitively', () => {
    expect(searchPlaces('JERI', places, pending).map((result) => result.slug))
      .toEqual(['jericho']);
  });

  test('matches unaccented Vietnamese against a localized name', () => {
    expect(searchPlaces('gie-ru', places, pending).map((result) => result.slug))
      .toEqual(['jerusalem']);
  });

  test('matches alternative names case- and diacritic-insensitively', () => {
    const jordan = place('jordan', 'Jordan', 'waterway', ['Yarden', 'Sông Gio-đanh']);

    expect(searchPlaces('yarden', [jordan], []).map((result) => result.slug))
      .toEqual(['jordan']);
    expect(searchPlaces('song gio-danh', [jordan], []).map((result) => result.slug))
      .toEqual(['jordan']);
  });

  test('matches the English name through the Vietnamese search alias', () => {
    const jerusalem = place('jerusalem', 'Giê-ru-sa-lem', 'city', ['Jerusalem']);

    expect(searchPlaces('JERUSALEM', [jerusalem], []).map((result) => result.slug))
      .toEqual(['jerusalem']);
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
