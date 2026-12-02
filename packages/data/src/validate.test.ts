import { describe, expect, test } from 'bun:test';

import {
  identificationSchema,
  modernSiteSchema,
  placeRecordSchema,
  placesSourceSchema,
  type Identification,
  type ModernSite,
  type PlaceRecord,
  type PlacesSource,
} from './schema';
import { PLACES_SOURCE } from './sources/places';
import { summarizeSource, validateSource } from './validate';

const modernSite: ModernSite = { id: 'site-test', coordinates: [35, 31] };
const identification: Identification = {
  id: 'identification-test',
  modernSiteId: 'site-test',
  status: 'identified',
  confidence: 'high',
  primary: true,
};
const validPlace: PlaceRecord = {
  slug: 'test-place',
  name: { vi: 'Nơi thử', en: 'Test place' },
  category: 'city',
  tier: 1,
  identifications: [identification],
};
const validSource: PlacesSource = { modernSites: [modernSite], places: [validPlace] };

function place(slug: string, overrides: Partial<PlaceRecord> = {}): PlaceRecord {
  return {
    ...validPlace,
    slug,
    identifications: [
      {
        ...identification, id: `identification-${slug}`, modernSiteId: 'site-test', primary: true, 
      },
    ],
    ...overrides,
  };
}

describe('modernSiteSchema', () => {
  test('accepts a valid site with optional precision and source', () => {
    expect(modernSiteSchema.safeParse(modernSite).success).toBe(true);
    expect(
      modernSiteSchema.safeParse({
        ...modernSite,
        precisionMeters: 250,
        coordSource: 'osm',
      }).success,
    ).toBe(true);
  });

  test('rejects coordinates outside the longitude/latitude range', () => {
    expect(modernSiteSchema.safeParse({ ...modernSite, coordinates: [181, 31] }).success).toBe(false);
    expect(modernSiteSchema.safeParse({ ...modernSite, coordinates: [35, -91] }).success).toBe(false);
    expect(modernSiteSchema.safeParse({ ...modernSite, coordinates: [35] }).success).toBe(false);
  });

  test('rejects a non-positive precision and unknown coordinate source', () => {
    expect(modernSiteSchema.safeParse({ ...modernSite, precisionMeters: 0 }).success).toBe(false);
    expect(modernSiteSchema.safeParse({ ...modernSite, precisionMeters: -5 }).success).toBe(false);
    expect(modernSiteSchema.safeParse({ ...modernSite, coordSource: 'gps' }).success).toBe(false);
  });

  test('rejects an invalid site id', () => {
    expect(modernSiteSchema.safeParse({ ...modernSite, id: 'Site Test' }).success).toBe(false);
    expect(modernSiteSchema.safeParse({ ...modernSite, id: 'site_test' }).success).toBe(false);
  });
});

describe('placeRecordSchema', () => {
  test('accepts a valid record with and without identifications', () => {
    expect(placeRecordSchema.safeParse(validPlace).success).toBe(true);
    expect(placeRecordSchema.safeParse({ ...validPlace, identifications: [] }).success).toBe(true);
  });

  test('accepts optional external identifiers without leaking dataset shapes', () => {
    expect(
      placeRecordSchema.safeParse({
        ...validPlace,
        externalIds: { openbible: 'abc123', wikidata: 'Q123', pleiades: '687932' },
      }).success,
    ).toBe(true);
    expect(placeRecordSchema.safeParse({ ...validPlace, externalIds: { wikidata: '' } }).success).toBe(
      false,
    );
  });

  test('rejects an invalid slug', () => {
    expect(placeRecordSchema.safeParse({ ...validPlace, slug: 'Not A Slug' }).success).toBe(false);
    expect(placeRecordSchema.safeParse({ ...validPlace, slug: 'test_place' }).success).toBe(false);
  });

  test('rejects unknown category and tier', () => {
    expect(placeRecordSchema.safeParse({ ...validPlace, category: 'village' }).success).toBe(false);
    expect(placeRecordSchema.safeParse({ ...validPlace, tier: 0 }).success).toBe(false);
    expect(placeRecordSchema.safeParse({ ...validPlace, tier: 4 }).success).toBe(false);
    expect(placeRecordSchema.safeParse({ ...validPlace, tier: 1.5 }).success).toBe(false);
  });

  test('rejects a missing or empty locale name', () => {
    expect(placeRecordSchema.safeParse({ ...validPlace, name: { vi: 'Nơi thử' } }).success).toBe(
      false,
    );
    expect(
      placeRecordSchema.safeParse({ ...validPlace, name: { vi: '   ', en: 'Test place' } }).success,
    ).toBe(false);
  });
});

describe('identificationSchema', () => {
  test('rejects an invalid status or confidence', () => {
    expect(identificationSchema.safeParse({ ...identification, status: 'verified' }).success).toBe(
      false,
    );
    expect(
      identificationSchema.safeParse({ ...identification, confidence: 'sure' }).success,
    ).toBe(false);
  });

  test('rejects a non-id modern site reference', () => {
    expect(
      identificationSchema.safeParse({ ...identification, modernSiteId: 'Site Test' }).success,
    ).toBe(false);
  });

  test('accepts a non-primary identification', () => {
    expect(identificationSchema.safeParse({ ...identification, primary: false }).success).toBe(true);
    expect(identificationSchema.safeParse({ ...identification, primary: undefined }).success).toBe(
      true,
    );
  });
});

describe('placesSourceSchema', () => {
  test('accepts a valid source container', () => {
    expect(placesSourceSchema.safeParse(validSource).success).toBe(true);
  });

  test('rejects a missing modernSites container', () => {
    expect(placesSourceSchema.safeParse({ places: [validPlace] }).success).toBe(false);
  });
});

describe('validateSource', () => {
  test('accepts the shipped editorial source', () => {
    const source = validateSource(PLACES_SOURCE);
    expect(source.modernSites).toHaveLength(30);
    expect(source.places).toHaveLength(30);
    expect(
      source.places.every(
        (entry) => entry.identifications.length === 1 && entry.identifications[0]!.primary === true,
      ),
    ).toBe(true);
    expect(source.places.every((entry) => entry.name.vi.length > 0 && entry.name.en.length > 0)).toBe(
      true,
    );
  });

  test('summarizes mapped, pending, identifications and modern sites', () => {
    expect(summarizeSource(PLACES_SOURCE)).toContain(
      '30 places (30 mapped, 0 pending), 30 identifications, 30 modern sites',
    );

    const withPending: PlacesSource = {
      modernSites: PLACES_SOURCE.modernSites,
      places: [
        ...PLACES_SOURCE.places,
        place('pending-place', { identifications: [] }),
      ],
    };
    expect(summarizeSource(withPending)).toContain(
      '31 places (30 mapped, 1 pending), 30 identifications, 30 modern sites',
    );
  });

  test('accepts a place with no identifications as pending', () => {
    const source = validateSource({
      modernSites: [modernSite],
      places: [{ ...validPlace, identifications: [] }],
    });
    expect(source.places[0]!.identifications).toEqual([]);
  });

  test('accepts one modern site matched by several places', () => {
    const source = validateSource({
      modernSites: [modernSite],
      places: [place('place-a'), place('place-b')],
    });
    expect(source.places).toHaveLength(2);
    expect(source.modernSites).toHaveLength(1);
  });

  test('rejects duplicate modern site ids', () => {
    expect(() =>
      validateSource({ modernSites: [modernSite, { ...modernSite }], places: [] }),
    ).toThrow(/duplicate modern site id "site-test"/);
  });

  test('rejects duplicate place slugs', () => {
    expect(() =>
      validateSource({ modernSites: [modernSite], places: [validPlace, { ...validPlace }] }),
    ).toThrow(/duplicate slug "test-place"/);
  });

  test('rejects duplicate identification ids across places', () => {
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [
          validPlace,
          place('other-place', {
            identifications: [{ ...identification, id: 'identification-test' }],
          }),
        ],
      }),
    ).toThrow(/duplicate identification id "identification-test"/);
  });

  test('rejects an unknown modern site reference', () => {
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [
          place('bad-place', {
            identifications: [{ ...identification, id: 'identification-bad', modernSiteId: 'site-nowhere' }],
          }),
        ],
      }),
    ).toThrow(/unknown modern site "site-nowhere"/);
  });

  test('rejects more than one primary identification per place', () => {
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [
          place('two-primary-place', {
            identifications: [
              { ...identification, id: 'identification-one', primary: true },
              { ...identification, id: 'identification-two', primary: true },
            ],
          }),
        ],
      }),
    ).toThrow(/more than one primary identification/);
  });

  test('rejects identifications without a primary', () => {
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [
          place('no-primary-place', {
            identifications: [{ ...identification, primary: false }],
          }),
        ],
      }),
    ).toThrow(/a place with identifications needs a primary/);
  });

  test('rejects a place matching the same modern site twice', () => {
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [
          place('duplicate-match-place', {
            identifications: [
              { ...identification, id: 'identification-one', primary: true },
              { ...identification, id: 'identification-two', primary: false },
            ],
          }),
        ],
      }),
    ).toThrow(/matches modern site "site-test" more than once/);
  });

  test('rejects malformed records with a readable error', () => {
    expect(() =>
      validateSource({
        modernSites: [{ ...modernSite, coordinates: [200, 31] }],
        places: [],
      }),
    ).toThrow(/longitude/);
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [{ ...validPlace, name: { vi: '', en: 'Test place' } }],
      }),
    ).toThrow(/name must not be empty/);
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [{ ...validPlace, identifications: [{ ...identification, status: 'sure' }] }],
      }),
    ).toThrow(/status/);
  });
});
