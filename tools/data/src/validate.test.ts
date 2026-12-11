import {
  describe, expect, spyOn, test,
} from 'bun:test';

import {
  bookSchema,
  identificationSchema,
  journeyEraSchema,
  journeySchema,
  modernSiteSchema,
  placeGeometrySchema,
  placeRecordSchema,
  placesSourceSchema,
  referenceSchema,
  type Book,
  type Identification,
  type JourneyEra,
  type ModernSite,
  type PlaceRecord,
  type PlacesSource,
} from './schema';
import {
  FIXTURE_SOURCE,
} from './test/fixture';
import { summarizeSource, validateSource } from './validate';

const modernSite: ModernSite = {
  id: 'site-test',
  name: { vi: 'Nơi thử', en: 'Test site' },
  coordinates: [35, 31],
};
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
  types: ['settlement'],
  primaryType: 'settlement',
  tier: 1,
  identifications: [identification],
};
const genesis: Book = {
  id: 'genesis',
  name: { vi: 'Sáng Thế', en: 'Genesis' },
  abbreviation: { vi: 'St', en: 'Gn' },
  order: 1,
  testament: 'old',
  deuterocanonical: false,
};
const era: JourneyEra = {
  id: 'era-test',
  name: { vi: 'Thời kỳ thử', en: 'Test era' },
  order: 1,
};
const validSource: PlacesSource = {
  modernSites: [modernSite],
  places: [validPlace],
  books: [genesis],
  references: [],
  journeyEras: [era],
  journeys: [],
};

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

  test('accepts a line geometry record and rejects a one-point line', () => {
    const line = {
      ...validPlace,
      category: 'waterway',
      identifications: [],
      geometry: { type: 'LineString', coordinates: [[35.5, 33], [35.4, 31]] },
    };
    expect(placeRecordSchema.safeParse(line).success).toBe(true);
    expect(
      placeRecordSchema.safeParse({
        ...line,
        geometry: { type: 'LineString', coordinates: [[35.5, 33]] },
      }).success,
    ).toBe(false);
    expect(
      placeRecordSchema.safeParse({
        ...line,
        geometry: { type: 'LineString', coordinates: [[181, 33], [35.4, 31]] },
      }).success,
    ).toBe(false);
    expect(placeGeometrySchema.safeParse(line.geometry).success).toBe(true);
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

  test('requires at least one non-empty type and a primary type', () => {
    expect(placeRecordSchema.safeParse({ ...validPlace, types: [] }).success).toBe(false);
    expect(placeRecordSchema.safeParse({ ...validPlace, types: ['  '] }).success).toBe(false);
    expect(placeRecordSchema.safeParse({ ...validPlace, types: undefined }).success).toBe(false);
    expect(placeRecordSchema.safeParse({ ...validPlace, primaryType: '' }).success).toBe(false);
    expect(placeRecordSchema.safeParse({ ...validPlace, primaryType: undefined }).success).toBe(
      false,
    );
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

describe('bookSchema', () => {
  test('accepts a canonical book and rejects a bad order or testament', () => {
    expect(bookSchema.safeParse(genesis).success).toBe(true);
    expect(bookSchema.safeParse({ ...genesis, order: 0 }).success).toBe(false);
    expect(bookSchema.safeParse({ ...genesis, order: 74 }).success).toBe(false);
    expect(bookSchema.safeParse({ ...genesis, testament: 'apocrypha' }).success).toBe(false);
  });

  test('rejects an invalid book id', () => {
    expect(bookSchema.safeParse({ ...genesis, id: 'Genesis' }).success).toBe(false);
  });

  test('requires a non-empty localized abbreviation', () => {
    expect(bookSchema.safeParse({ ...genesis, abbreviation: undefined }).success).toBe(false);
    expect(bookSchema.safeParse({ ...genesis, abbreviation: { vi: 'St' } }).success).toBe(false);
    expect(
      bookSchema.safeParse({ ...genesis, abbreviation: { vi: '  ', en: 'Gn' } }).success,
    ).toBe(false);
  });
});

describe('referenceSchema', () => {
  const reference = {
    id: 'ref-test',
    bookId: 'genesis',
    chapter: 1,
    verseStart: 3,
    verseEnd: 5,
    placeSlugs: ['test-place'],
  };

  test('accepts a range and a single verse', () => {
    expect(referenceSchema.safeParse(reference).success).toBe(true);
    expect(referenceSchema.safeParse({ ...reference, verseEnd: undefined }).success).toBe(true);
  });

  test('rejects an inverted range, empty places, and bad chapter numbers', () => {
    expect(referenceSchema.safeParse({ ...reference, verseEnd: 2 }).success).toBe(false);
    expect(referenceSchema.safeParse({ ...reference, placeSlugs: [] }).success).toBe(false);
    expect(referenceSchema.safeParse({ ...reference, chapter: 0 }).success).toBe(false);
    expect(referenceSchema.safeParse({ ...reference, verseStart: 0 }).success).toBe(false);
  });
});

describe('journeyEraSchema', () => {
  test('accepts a valid era and rejects a bad order', () => {
    expect(journeyEraSchema.safeParse(era).success).toBe(true);
    expect(journeyEraSchema.safeParse({ ...era, order: 0 }).success).toBe(false);
    expect(journeyEraSchema.safeParse({ ...era, order: 1.5 }).success).toBe(false);
  });

  test('rejects an invalid era id', () => {
    expect(journeyEraSchema.safeParse({ ...era, id: 'Era Test' }).success).toBe(false);
  });
});

describe('journeySchema', () => {
  test('requires at least two stops', () => {
    const journey = {
      id: 'journey-test',
      name: { vi: 'Hành trình', en: 'Test journey' },
      eraId: era.id,
      order: 1,
      stopSlugs: ['test-place', 'test-place-2'],
      referenceIds: [],
    };
    expect(journeySchema.safeParse(journey).success).toBe(true);
    expect(journeySchema.safeParse({ ...journey, stopSlugs: ['test-place'] }).success).toBe(false);
  });

  test('requires an era and a positive order', () => {
    const journey = {
      id: 'journey-test',
      name: { vi: 'Hành trình', en: 'Test journey' },
      eraId: era.id,
      order: 1,
      stopSlugs: ['test-place', 'test-place-2'],
      referenceIds: [],
    };
    expect(journeySchema.safeParse({ ...journey, eraId: undefined }).success).toBe(false);
    expect(journeySchema.safeParse({ ...journey, order: 0 }).success).toBe(false);
    expect(journeySchema.safeParse({ ...journey, order: 1.5 }).success).toBe(false);
  });
});

describe('placesSourceSchema', () => {
  test('accepts a valid source container and defaults new collections', () => {
    expect(placesSourceSchema.safeParse(validSource).success).toBe(true);
    const parsed = placesSourceSchema.parse({ modernSites: [modernSite], places: [validPlace] });
    expect(parsed.books).toEqual([]);
    expect(parsed.references).toEqual([]);
    expect(parsed.journeyEras).toEqual([]);
    expect(parsed.journeys).toEqual([]);
  });

  test('rejects a missing modernSites container', () => {
    expect(placesSourceSchema.safeParse({ places: [validPlace] }).success).toBe(false);
  });
});

describe('validateSource', () => {
  test('accepts the fixture source', () => {
    const source = validateSource(FIXTURE_SOURCE);
    expect(source.modernSites).toHaveLength(FIXTURE_SOURCE.modernSites.length);
    expect(source.places).toHaveLength(FIXTURE_SOURCE.places.length);
    expect(source.books).toHaveLength(FIXTURE_SOURCE.books.length);
    expect(source.references).toHaveLength(FIXTURE_SOURCE.references.length);
    expect(source.journeyEras).toHaveLength(FIXTURE_SOURCE.journeyEras.length);
    const eraIds = new Set(source.journeyEras.map((entry) => entry.id));
    expect(source.journeys).toHaveLength(FIXTURE_SOURCE.journeys.length);
    expect(source.journeys.every((journey) => eraIds.has(journey.eraId))).toBe(true);
    expect(source.modernSites.every((site) => (
      site.name.en.length > 0
      && (site.name.vi === undefined || site.name.vi.length > 0)
    ))).toBe(true);
  });

  test('summarizes mapped, pending, lines, identifications and modern sites', () => {
    expect(summarizeSource(FIXTURE_SOURCE)).toContain(
      '4 places (2 mapped, 1 pending, 1 lines), 3 identifications, 2 modern sites',
    );

    const withPending: PlacesSource = {
      ...FIXTURE_SOURCE,
      places: [
        ...FIXTURE_SOURCE.places,
        place('pending-place', { identifications: [] }),
      ],
    };
    expect(summarizeSource(withPending)).toContain(
      '5 places (2 mapped, 2 pending, 1 lines), 3 identifications, 2 modern sites',
    );
    expect(summarizeSource(FIXTURE_SOURCE)).toContain(
      'types: cliff 1, region 1, river 1, settlement 1',
    );
  });

  test('warns about a type outside the vocabulary without failing', () => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const source = validateSource({
        modernSites: [modernSite],
        places: [{ ...validPlace, types: ['cave'], primaryType: 'cave' }],
      });

      expect(source.places).toHaveLength(1);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('unknown type "cave"'));
      expect(summarizeSource(source)).toContain('types: cave 1');
    }
    finally {
      warn.mockRestore();
    }
  });

  test('accepts a place with no identifications as pending and geometry without identifications', () => {
    const source = validateSource({
      modernSites: [modernSite],
      places: [
        { ...validPlace, identifications: [] },
        {
          ...validPlace,
          slug: 'line-place',
          category: 'waterway',
          identifications: [],
          geometry: { type: 'LineString', coordinates: [[35, 31], [35.5, 31.5]] },
        },
      ],
    });
    expect(source.places[0]!.identifications).toEqual([]);
    expect(source.places[1]!.geometry?.type).toBe('LineString');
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

  test('rejects a geometry place that also has identifications', () => {
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [
          place('line-with-id', {
            category: 'waterway',
            geometry: { type: 'LineString', coordinates: [[35, 31], [35.5, 31.5]] },
          }),
        ],
      }),
    ).toThrow(/a place with geometry must not have identifications/);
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

  test('rejects duplicate book ids and orders', () => {
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [],
        books: [genesis, { ...genesis, order: 2 }],
      }),
    ).toThrow(/duplicate book id "genesis"/);
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [],
        books: [genesis, { ...genesis, id: 'exodus' }],
      }),
    ).toThrow(/duplicate book order 1/);
  });

  test('rejects duplicate or overlong abbreviations within a locale', () => {
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [],
        books: [genesis, { ...genesis, id: 'exodus', order: 2 }],
      }),
    ).toThrow(/duplicate abbreviation "Gn"/);
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [],
        books: [
          genesis,
          {
            ...genesis,
            id: 'exodus',
            order: 2,
            abbreviation: { vi: 'St', en: 'Ex' },
          },
        ],
      }),
    ).toThrow(/duplicate abbreviation "St"/);
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [],
        books: [{ ...genesis, abbreviation: { vi: 'St', en: 'Genesis-longer' } }],
      }),
    ).toThrow(/longer than 12 characters/);
  });

  test('rejects references with unknown books, places or journeys', () => {
    const reference = {
      id: 'ref-test',
      bookId: 'genesis',
      chapter: 1,
      verseStart: 1,
      placeSlugs: ['test-place'],
    };
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [validPlace],
        books: [genesis],
        references: [{ ...reference, bookId: 'nowhere' }],
      }),
    ).toThrow(/unknown book "nowhere"/);
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [validPlace],
        books: [genesis],
        references: [{ ...reference, placeSlugs: ['nowhere'] }],
      }),
    ).toThrow(/unknown place "nowhere"/);
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [validPlace],
        books: [genesis],
        references: [{ ...reference, journeyIds: ['nowhere'] }],
      }),
    ).toThrow(/unknown journey "nowhere"/);
  });

  test('rejects key references that are unknown or do not mention the place', () => {
    const reference = {
      id: 'ref-test',
      bookId: 'genesis',
      chapter: 1,
      verseStart: 1,
      placeSlugs: ['test-place'],
    };

    expect(() =>
      validateSource({
        ...validSource,
        places: [{ ...validPlace, keyReferenceIds: ['ref-nowhere'] }],
        references: [reference],
      }),
    ).toThrow(/unknown reference "ref-nowhere"/);

    expect(() =>
      validateSource({
        ...validSource,
        places: [
          { ...validPlace, keyReferenceIds: ['ref-test'] },
          place('other-place'),
        ],
        references: [{ ...reference, placeSlugs: ['other-place'] }],
      }),
    ).toThrow(/does not mention this place/);
  });

  test('rejects journeys with unknown, unmapped or duplicate stops and unknown references', () => {
    const journey = {
      id: 'journey-test',
      name: { vi: 'Hành trình', en: 'Test journey' },
      eraId: era.id,
      order: 1,
      stopSlugs: ['test-place', 'test-place-2'],
      referenceIds: [],
    };

    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [validPlace],
        journeyEras: [era],
        journeys: [journey],
      }),
    ).toThrow(/stopSlugs.1: unknown place "test-place-2"/);

    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [validPlace, place('pending-place', { identifications: [] })],
        journeyEras: [era],
        journeys: [{ ...journey, stopSlugs: ['test-place', 'pending-place'] }],
      }),
    ).toThrow(/is not mapped/);

    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [validPlace, place('test-place-2')],
        journeyEras: [era],
        journeys: [{ ...journey, stopSlugs: ['test-place', 'test-place', 'test-place-2'] }],
      }),
    ).toThrow(/duplicate stop "test-place"/);

    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [validPlace, place('test-place-2')],
        journeyEras: [era],
        journeys: [{ ...journey, referenceIds: ['ref-nowhere'] }],
      }),
    ).toThrow(/unknown reference "ref-nowhere"/);
  });

  test('rejects duplicate era ids and orders', () => {
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [],
        journeyEras: [era, { ...era }],
      }),
    ).toThrow(/duplicate era id "era-test"/);
    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [],
        journeyEras: [era, { ...era, id: 'era-other' }],
      }),
    ).toThrow(/duplicate era order 1/);
  });

  test('rejects journeys with an unknown era or a duplicate order within one era', () => {
    const journey = {
      id: 'journey-test',
      name: { vi: 'Hành trình', en: 'Test journey' },
      eraId: era.id,
      order: 1,
      stopSlugs: ['test-place', 'test-place-2'],
      referenceIds: [],
    };

    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [validPlace, place('test-place-2')],
        journeyEras: [era],
        journeys: [{ ...journey, eraId: 'era-nowhere' }],
      }),
    ).toThrow(/unknown era "era-nowhere"/);

    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [validPlace, place('test-place-2')],
        journeyEras: [era],
        journeys: [journey, { ...journey, id: 'journey-other' }],
      }),
    ).toThrow(/duplicate journey order 1 in era "era-test"/);

    expect(() =>
      validateSource({
        modernSites: [modernSite],
        places: [validPlace, place('test-place-2')],
        journeyEras: [era],
        journeys: [journey, { ...journey, id: 'journey-other', order: 2 }],
      }),
    ).not.toThrow();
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
