import { describe, expect, test } from 'bun:test';

import { placeRecordSchema, type PlaceRecord } from './schema';
import { PLACES_SOURCE } from './sources/places';
import { summarizePlaces, validatePlaces } from './validate';

const validPlace: PlaceRecord = {
  slug: 'test-place',
  name: { vi: 'Nơi thử', en: 'Test place' },
  category: 'city',
  confidence: 'high',
  tier: 1,
  coordinates: [35, 31],
};

describe('placeRecordSchema', () => {
  test('accepts a valid record', () => {
    expect(placeRecordSchema.safeParse(validPlace).success).toBe(true);
  });

  test('rejects coordinates outside the longitude/latitude range', () => {
    expect(
      placeRecordSchema.safeParse({ ...validPlace, coordinates: [181, 31] }).success,
    ).toBe(false);
    expect(
      placeRecordSchema.safeParse({ ...validPlace, coordinates: [35, -91] }).success,
    ).toBe(false);
  });

  test('rejects an invalid slug', () => {
    expect(placeRecordSchema.safeParse({ ...validPlace, slug: 'Not A Slug' }).success).toBe(false);
  });

  test('rejects unknown category and confidence', () => {
    expect(placeRecordSchema.safeParse({ ...validPlace, category: 'village' }).success).toBe(false);
    expect(placeRecordSchema.safeParse({ ...validPlace, confidence: 'sure' }).success).toBe(false);
  });

  test('requires a tier between 1 and 3', () => {
    expect(placeRecordSchema.safeParse({ ...validPlace, tier: 1 }).success).toBe(true);
    expect(placeRecordSchema.safeParse({ ...validPlace, tier: 3 }).success).toBe(true);
    expect(placeRecordSchema.safeParse({ ...validPlace, tier: 0 }).success).toBe(false);
    expect(placeRecordSchema.safeParse({ ...validPlace, tier: 4 }).success).toBe(false);
    expect(placeRecordSchema.safeParse({ ...validPlace, tier: 1.5 }).success).toBe(false);
    expect(
      placeRecordSchema.safeParse({
        slug: validPlace.slug,
        name: validPlace.name,
        category: validPlace.category,
        confidence: validPlace.confidence,
        coordinates: validPlace.coordinates,
      }).success,
    ).toBe(false);
  });

  test('rejects a missing or empty locale name', () => {
    const missingEnglish = { ...validPlace, name: { vi: 'Nơi thử' } };
    const emptyVietnamese = { ...validPlace, name: { vi: '   ', en: 'Test place' } };
    expect(placeRecordSchema.safeParse(missingEnglish).success).toBe(false);
    expect(placeRecordSchema.safeParse(emptyVietnamese).success).toBe(false);
  });
});

describe('validatePlaces', () => {
  test('accepts the shipped editorial source', () => {
    const places = validatePlaces(PLACES_SOURCE);
    expect(places).toHaveLength(30);
    expect(places.every((place) => place.name.vi.length > 0 && place.name.en.length > 0)).toBe(true);
    expect(summarizePlaces(places)).toContain('30 places');
  });

  test('rejects duplicate slugs with a readable error', () => {
    const duplicate = { ...validPlace, slug: 'same-slug' };
    expect(() => validatePlaces([duplicate, duplicate])).toThrow(/duplicate slug "same-slug"/);
  });

  test('rejects malformed records without writing anything', () => {
    const badCoordinates = { ...validPlace, coordinates: [200, 31] };
    expect(() => validatePlaces([badCoordinates])).toThrow(/longitude/);
    expect(() => validatePlaces([{ ...validPlace, name: { vi: '', en: 'Test place' } }])).toThrow(
      /name must not be empty/,
    );
  });
});
