import {
  afterEach, describe, expect, test,
} from 'bun:test';
import {
  mkdtemp, readFile, readdir, rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  buildPlaceArtifacts, computeVersion, generatePlaceData, type PlaceArtifacts,
} from './generate';
import type {
  JourneyFeatureCollection,
  LocalizedBook,
  LocalizedModernSite,
  LocalizedTradition,
  PendingPlaceRecord,
  PlaceFeatureCollection,
  PlaceLineFeatureCollection,
  PlaceLocale,
  PlaceRecord,
  PlacesManifest,
  PlacesSource,
} from './schema';
import { PLACES_SOURCE } from './sources/places';

const jerusalem = PLACES_SOURCE.places.find((place) => place.slug === 'jerusalem')!;

const SEED_COUNTS = {
  places: 60,
  mapped: 58,
  pending: 1,
  lines: 1,
  identifications: 59,
  modernSites: 59,
  books: 73,
  references: 58,
  journeys: 25,
  traditions: 4,
} as const;

const tempDirs: string[] = [];

async function makeTempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'elora-data-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function readArtifacts(outDir: string): Promise<Record<string, string>> {
  const keys = Object.keys(buildPlaceArtifacts(PLACES_SOURCE).files);
  const files: Record<string, string> = {};
  for (const file of keys) {
    files[file] = await readFile(join(outDir, file), 'utf8');
  }
  return files;
}

function sourceWithPlaces(places: PlaceRecord[]): PlacesSource {
  return { ...PLACES_SOURCE, places };
}

function sourceWithPlace(overrides: Partial<PlaceRecord>): PlacesSource {
  return sourceWithPlaces(
    PLACES_SOURCE.places.map((place) =>
      place.slug === 'jerusalem' ? { ...place, ...overrides } : place,
    ),
  );
}

function collection(out: PlaceArtifacts, locale: PlaceLocale) {
  return JSON.parse(out.files[`places/${locale}.json`]) as PlaceFeatureCollection;
}

function pending(out: PlaceArtifacts, locale: PlaceLocale) {
  return JSON.parse(out.files[`pending/${locale}.json`]) as PendingPlaceRecord[];
}

function lines(out: PlaceArtifacts, locale: PlaceLocale) {
  return JSON.parse(out.files[`lines/${locale}.json`]) as PlaceLineFeatureCollection;
}

function books(out: PlaceArtifacts, locale: PlaceLocale) {
  return JSON.parse(out.files[`books/${locale}.json`]) as LocalizedBook[];
}

function modernSites(out: PlaceArtifacts, locale: PlaceLocale) {
  return JSON.parse(out.files[`modern-sites/${locale}.json`]) as LocalizedModernSite[];
}

function journeys(out: PlaceArtifacts, locale: PlaceLocale) {
  return JSON.parse(out.files[`journeys/${locale}.json`]) as JourneyFeatureCollection;
}

function traditions(out: PlaceArtifacts, locale: PlaceLocale) {
  return JSON.parse(out.files[`traditions/${locale}.json`]) as LocalizedTradition[];
}

describe('place artifacts', () => {
  test('version is the first 8 hex chars and ignores source order', () => {
    const version = computeVersion(PLACES_SOURCE);
    expect(version).toMatch(/^[0-9a-f]{8}$/);
    expect(
      computeVersion({
        ...PLACES_SOURCE,
        modernSites: [...PLACES_SOURCE.modernSites].reverse(),
        places: [...PLACES_SOURCE.places].reverse(),
        books: [...PLACES_SOURCE.books].reverse(),
        references: [...PLACES_SOURCE.references].reverse(),
        journeys: [...PLACES_SOURCE.journeys].reverse(),
        traditions: [...PLACES_SOURCE.traditions].reverse(),
      }),
    ).toBe(version);
  });

  test('version changes when a tier changes', () => {
    expect(computeVersion(sourceWithPlace({ tier: 3 }))).not.toBe(
      computeVersion(PLACES_SOURCE),
    );
  });

  test('version changes when an identification confidence or status changes', () => {
    const base = computeVersion(PLACES_SOURCE);
    const identification = jerusalem.identifications[0]!;

    expect(
      computeVersion(
        sourceWithPlace({ identifications: [{ ...identification, confidence: 'low' }] }),
      ),
    ).not.toBe(base);
    expect(
      computeVersion(
        sourceWithPlace({ identifications: [{ ...identification, status: 'proposed' }] }),
      ),
    ).not.toBe(base);
  });

  test('version changes when the primary identification changes', () => {
    const [first, ...rest] = sourceWithPlace({}).places;
    const primaryMoved: PlacesSource = {
      ...PLACES_SOURCE,
      modernSites: [
        ...PLACES_SOURCE.modernSites,
        { id: 'site-jerusalem-alt', name: { vi: 'Giê-ru-sa-lem (khác)', en: 'Jerusalem (alternate)' }, coordinates: [35.3, 31.8] },
      ],
      places: [
        {
          ...first!,
          identifications: [
            { ...first!.identifications[0]!, primary: false },
            {
              id: 'identification-jerusalem-alt',
              modernSiteId: 'site-jerusalem-alt',
              status: 'proposed',
              confidence: 'medium',
              primary: true,
            },
          ],
        },
        ...rest,
      ],
    };

    expect(computeVersion(primaryMoved)).not.toBe(computeVersion(PLACES_SOURCE));
  });

  test('version changes when a modern site coordinate changes', () => {
    const moved: PlacesSource = {
      ...PLACES_SOURCE,
      modernSites: PLACES_SOURCE.modernSites.map((site) =>
        site.id === 'site-jerusalem' ? { ...site, coordinates: [35.2138, 31.7684] } : site,
      ),
    };

    expect(computeVersion(moved)).not.toBe(computeVersion(PLACES_SOURCE));
  });

  test('version changes when optional site metadata changes', () => {
    const withSource: PlacesSource = {
      ...PLACES_SOURCE,
      modernSites: PLACES_SOURCE.modernSites.map((site) =>
        site.id === 'site-jerusalem' ? { ...site, precisionMeters: 100, coordSource: 'manual' } : site,
      ),
    };

    expect(computeVersion(withSource)).not.toBe(computeVersion(PLACES_SOURCE));
  });

  test('version changes when place geometry, a book, a reference, a journey or a tradition changes', () => {
    const base = computeVersion(PLACES_SOURCE);

    const movedLine: PlacesSource = {
      ...PLACES_SOURCE,
      places: PLACES_SOURCE.places.map((place) =>
        place.slug === 'jordan-river' && place.geometry
          ? {
            ...place,
            geometry: {
              ...place.geometry,
              coordinates: [[35.58, 33.25], ...place.geometry.coordinates.slice(1)],
            },
          }
          : place,
      ),
    };
    expect(computeVersion(movedLine)).not.toBe(base);

    const reorderedBook: PlacesSource = {
      ...PLACES_SOURCE,
      books: PLACES_SOURCE.books.map((book) =>
        book.id === 'genesis' ? { ...book, order: 2 } : book,
      ),
    };
    expect(computeVersion(reorderedBook)).not.toBe(base);

    const deuterocanonical: PlacesSource = {
      ...PLACES_SOURCE,
      books: PLACES_SOURCE.books.map((book) =>
        book.id === 'genesis' ? { ...book, deuterocanonical: true } : book,
      ),
    };
    expect(computeVersion(deuterocanonical)).not.toBe(base);

    const retargetedReference: PlacesSource = {
      ...PLACES_SOURCE,
      references: PLACES_SOURCE.references.map((reference) =>
        reference.id === 'ref-bethulia-siege'
          ? { ...reference, placeSlugs: ['bethlehem'] }
          : reference,
      ),
    };
    expect(computeVersion(retargetedReference)).not.toBe(base);

    const alteredJourney: PlacesSource = {
      ...PLACES_SOURCE,
      journeys: PLACES_SOURCE.journeys.map((journey) =>
        journey.id === 'exodus'
          ? { ...journey, stopSlugs: ['rameses', 'sinai'] }
          : journey,
      ),
    };
    expect(computeVersion(alteredJourney)).not.toBe(base);

    const alteredTradition: PlacesSource = {
      ...PLACES_SOURCE,
      traditions: PLACES_SOURCE.traditions.map((tradition) =>
        tradition.id === 'tradition-garden-tomb'
          ? { ...tradition, confidence: 'medium' }
          : tradition,
      ),
    };
    expect(computeVersion(alteredTradition)).not.toBe(base);
  });

  test('every locale contains all 53 mapped places localized, sorted by slug', () => {
    const out = buildPlaceArtifacts(PLACES_SOURCE);

    for (const locale of ['vi', 'en'] as const) {
      const features = collection(out, locale);
      expect(features.type).toBe('FeatureCollection');
      expect(features.features).toHaveLength(SEED_COUNTS.mapped);
      const slugs = features.features.map((feature) => feature.id);
      expect(slugs).toEqual([...slugs].sort());
      const first = features.features[0];
      expect(first).toBeDefined();
      expect(first!.properties.name).toBe(
        PLACES_SOURCE.places.find((place) => place.slug === first!.id)!.name[locale],
      );
    }
  });

  test('feature properties carry the primary identification and its count', () => {
    const out = buildPlaceArtifacts(PLACES_SOURCE);
    const feature = collection(out, 'en').features.find(
      (entry) => entry.properties.slug === 'jerusalem',
    )!;

    expect(feature.id).toBe('jerusalem');
    expect(feature.geometry).toEqual({ type: 'Point', coordinates: [35.2137, 31.7683] });
    expect(feature.properties).toEqual({
      slug: 'jerusalem',
      name: 'Jerusalem',
      category: 'city',
      tier: 1,
      identification: {
        id: 'identification-jerusalem',
        modernSiteId: 'site-jerusalem',
        status: 'identified',
        confidence: 'high',
      },
      identifications: [
        {
          id: 'identification-jerusalem',
          modernSiteId: 'site-jerusalem',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
      identificationCount: 1,
    });
    expect(Object.keys(feature.properties).sort()).toEqual([
      'category',
      'identification',
      'identificationCount',
      'identifications',
      'name',
      'slug',
      'tier',
    ]);
  });

  test('the app-facing places file stays point-only and excludes waterway and pending places', () => {
    const out = buildPlaceArtifacts(PLACES_SOURCE);

    for (const locale of ['vi', 'en'] as const) {
      for (const feature of collection(out, locale).features) {
        expect([1, 2, 3]).toContain(feature.properties.tier);
        expect(['city', 'region', 'landmark']).toContain(feature.properties.category);
        expect(feature.geometry.type).toBe('Point');
        expect(feature.properties.identificationCount).toBeGreaterThanOrEqual(1);
      }
      expect(collection(out, locale).features.some((feature) => feature.id === 'jordan-river')).toBe(
        false,
      );
      expect(collection(out, locale).features.some((feature) => feature.id === 'eden')).toBe(false);
    }
  });

  test('Libnah carries two candidates with exactly one primary', () => {
    const place = PLACES_SOURCE.places.find((entry) => entry.slug === 'libnah')!;
    expect(place.identifications).toHaveLength(2);
    expect(place.identifications.filter((entry) => entry.primary === true)).toHaveLength(1);
    expect(place.identifications.find((entry) => entry.primary)!.id).toBe('identification-libnah');

    const feature = collection(buildPlaceArtifacts(PLACES_SOURCE), 'en').features.find(
      (entry) => entry.id === 'libnah',
    )!;
    expect(feature.geometry.coordinates).toEqual([34.87, 31.58]);
    expect(feature.properties.identification.id).toBe('identification-libnah');
    expect(feature.properties.identifications).toHaveLength(2);
    expect(feature.properties.identifications.filter((entry) => entry.primary)).toHaveLength(1);
    expect(feature.properties.identifications[0]).toMatchObject({
      id: 'identification-libnah',
      primary: true,
    });
    expect(feature.properties.identificationCount).toBe(2);
  });

  test('Eden is pending, counted, and listed in the pending artifact', () => {
    const out = buildPlaceArtifacts(PLACES_SOURCE);
    const place = PLACES_SOURCE.places.find((entry) => entry.slug === 'eden')!;
    expect(place.identifications).toEqual([]);
    expect(place.geometry).toBeUndefined();
    expect(out.manifest.counts.pending).toBe(1);
    expect(pending(out, 'en')).toEqual([
      {
        slug: 'eden', name: 'Eden', category: 'region', tier: 3,
      },
    ]);
    expect(pending(out, 'vi')[0]!.name).toBe('Ê-đen');
    expect(collection(out, 'en').features.some((feature) => feature.id === 'eden')).toBe(false);
  });

  test('Jordan River is a line artifact and never appears in places', () => {
    const out = buildPlaceArtifacts(PLACES_SOURCE);
    const place = PLACES_SOURCE.places.find((entry) => entry.slug === 'jordan-river')!;
    expect(place.category).toBe('waterway');
    expect(place.identifications).toEqual([]);

    for (const locale of ['vi', 'en'] as const) {
      const artifact = lines(out, locale);
      expect(artifact.features).toHaveLength(1);
      const [feature] = artifact.features;
      expect(feature!.id).toBe('jordan-river');
      expect(feature!.geometry.type).toBe('LineString');
      expect(feature!.geometry.coordinates).toEqual(place.geometry!.coordinates);
      expect(feature!.geometry.coordinates.length).toBeGreaterThanOrEqual(2);
      expect(feature!.properties).toEqual({
        slug: 'jordan-river',
        name: locale === 'en' ? 'Jordan River' : 'Sông Gio-đan',
        category: 'waterway',
        tier: 2,
      });
      expect(collection(out, locale).features.some((entry) => entry.id === 'jordan-river')).toBe(
        false,
      );
      expect(pending(out, locale).some((entry) => entry.slug === 'jordan-river')).toBe(false);
    }
    expect(out.manifest.counts.lines).toBe(1);
  });

  test('every modern site has a localized name and Jericho resolves to Tell es-Sultan', () => {
    const out = buildPlaceArtifacts(PLACES_SOURCE);

    for (const locale of ['vi', 'en'] as const) {
      const artifact = modernSites(out, locale);
      expect(artifact).toHaveLength(SEED_COUNTS.modernSites);
      expect(artifact.map((site) => site.id)).toEqual(
        [...artifact.map((site) => site.id)].sort(),
      );
      expect(artifact.every((site) => site.name.length > 0)).toBe(true);
    }

    expect(modernSites(out, 'en').find((site) => site.id === 'site-jericho')).toEqual({
      id: 'site-jericho',
      name: 'Tell es-Sultan',
    });
    expect(modernSites(out, 'vi').find((site) => site.id === 'site-jericho')!.name).toBe(
      'Tell es-Sultan',
    );
  });

  test('the canonical book list is 73 ordered, unique books with localized abbreviations', () => {
    const out = buildPlaceArtifacts(PLACES_SOURCE);

    for (const locale of ['vi', 'en'] as const) {
      const artifact = books(out, locale);
      expect(artifact).toHaveLength(73);
      expect(artifact.map((book) => book.order)).toEqual(
        Array.from({ length: 73 }, (_value, index) => index + 1),
      );
      expect(new Set(artifact.map((book) => book.id)).size).toBe(73);
      expect(artifact.map((book) => book.name).every((name) => name.length > 0)).toBe(true);
      expect(
        artifact.every(
          (book) => book.abbreviation.length > 0 && book.abbreviation.length <= 12,
        ),
      ).toBe(true);
      expect(new Set(artifact.map((book) => book.abbreviation)).size).toBe(73);
      expect(artifact[0]).toMatchObject({ id: 'genesis', order: 1, testament: 'old' });
      expect(artifact.at(-1)).toMatchObject({ id: 'revelation', order: 73, testament: 'new' });
      expect(
        artifact.filter((book) => book.deuterocanonical).map((book) => book.id),
      ).toEqual([
        'tobit',
        'judith',
        '1-maccabees',
        '2-maccabees',
        'wisdom',
        'sirach',
        'baruch',
      ]);
    }

    expect(books(out, 'en').find((book) => book.id === 'baruch')!.name).toBe('Baruch');
    expect(books(out, 'vi').find((book) => book.id === 'baruch')!.name).toBe('Ba-rúc');

    const englishAbbreviations = new Map(
      books(out, 'en').map((book) => [book.id, book.abbreviation]),
    );
    const vietnameseAbbreviations = new Map(
      books(out, 'vi').map((book) => [book.id, book.abbreviation]),
    );
    expect(englishAbbreviations.get('1-kings')).toBe('1 Kgs');
    expect(vietnameseAbbreviations.get('1-kings')).toBe('1 V');
    expect(englishAbbreviations.get('matthew')).toBe('Mt');
    expect(vietnameseAbbreviations.get('matthew')).toBe('Mt');
    expect(englishAbbreviations.get('psalms')).toBe('Ps');
    expect(vietnameseAbbreviations.get('psalms')).toBe('Tv');
    expect(englishAbbreviations.get('revelation')).toBe('Rv');
    expect(vietnameseAbbreviations.get('revelation')).toBe('Kh');
  });

  test('references are structured, sorted, and cover dense and single mentions', () => {
    const out = buildPlaceArtifacts(PLACES_SOURCE);
    const references = JSON.parse(out.files['references.json']) as Array<{
      id: string;
      bookId: string;
      chapter: number;
      verseStart: number;
      verseEnd?: number;
      placeSlugs: string[];
      journeyIds?: string[];
    }>;

    expect(references).toHaveLength(SEED_COUNTS.references);
    expect(references.map((reference) => reference.id)).toEqual(
      [...references.map((reference) => reference.id)].sort(),
    );
    const bookIds = new Set(PLACES_SOURCE.books.map((book) => book.id));
    const placeSlugs = new Set(PLACES_SOURCE.places.map((place) => place.slug));
    const journeyIds = new Set(PLACES_SOURCE.journeys.map((journey) => journey.id));

    for (const reference of references) {
      expect(bookIds.has(reference.bookId)).toBe(true);
      expect(reference.chapter).toBeGreaterThanOrEqual(1);
      expect(reference.verseStart).toBeGreaterThanOrEqual(1);
      if (reference.verseEnd !== undefined) {
        expect(reference.verseEnd).toBeGreaterThanOrEqual(reference.verseStart);
      }
      expect(reference.placeSlugs.length).toBeGreaterThanOrEqual(1);
      for (const slug of reference.placeSlugs) {
        expect(placeSlugs.has(slug)).toBe(true);
      }
      for (const journeyId of reference.journeyIds ?? []) {
        expect(journeyIds.has(journeyId)).toBe(true);
      }
    }

    const jerusalemMentions = references.filter((reference) =>
      reference.placeSlugs.includes('jerusalem'),
    );
    expect(jerusalemMentions.length).toBeGreaterThanOrEqual(5);
    const bethuliaMentions = references.filter((reference) =>
      reference.placeSlugs.includes('bethulia'),
    );
    expect(bethuliaMentions).toHaveLength(1);
  });

  test('journeys use mapped ordered stops and draw a route through them', () => {
    const out = buildPlaceArtifacts(PLACES_SOURCE);
    const mapped = new Map(
      PLACES_SOURCE.places
        .filter((place) => place.identifications.some((entry) => entry.primary === true))
        .map((place) => [place.slug, place]),
    );
    const referenceIds = new Set(PLACES_SOURCE.references.map((reference) => reference.id));
    const actual = journeys(out, 'en');

    expect(actual.features).toHaveLength(SEED_COUNTS.journeys);
    expect(actual.features.map((feature) => feature.id)).toEqual([
      'ark-jerusalem',
      'child-jesus-jerusalem',
      'damascus-road',
      'elijah-horeb',
      'elisha-elijah',
      'emmaus-road',
      'exodus',
      'final-journey',
      'flight-to-egypt',
      'galilean-ministry',
      'gilgal-jericho',
      'hannah-shiloh',
      'holy-family',
      'jacob-egypt',
      'jonah-nineveh',
      'joseph-egypt',
      'maccabean-campaign',
      'naaman-healing',
      'nativity-journey',
      'nehemiah-walls',
      'pauline-mission',
      'peter-caesarea',
      'philip-gaza',
      'return-from-exile',
      'samaritan-journey',
    ]);

    const erasById = new Map(PLACES_SOURCE.journeyEras.map((entry) => [entry.id, entry]));
    const journeysById = new Map(PLACES_SOURCE.journeys.map((entry) => [entry.id, entry]));

    for (const feature of actual.features) {
      const { stops, referenceIds: journeyReferences } = feature.properties;
      const sourceJourney = journeysById.get(feature.id)!;
      const sourceEra = erasById.get(sourceJourney.eraId)!;
      expect(feature.properties.eraId).toBe(sourceJourney.eraId);
      expect(feature.properties.eraName).toBe(sourceEra.name.en);
      expect(feature.properties.eraOrder).toBe(sourceEra.order);
      expect(feature.properties.order).toBe(sourceJourney.order);
      expect(stops.length).toBeGreaterThanOrEqual(2);
      expect(stops.map((stop) => stop.order)).toEqual(stops.map((_value, index) => index));
      expect(feature.geometry.type).toBe('LineString');
      expect(feature.geometry.coordinates).toEqual(stops.map((stop) => stop.coordinates));
      for (const stop of stops) {
        expect(mapped.has(stop.slug)).toBe(true);
      }
      expect(journeyReferences.length).toBeGreaterThan(0);
      for (const referenceId of journeyReferences) {
        expect(referenceIds.has(referenceId)).toBe(true);
      }
    }

    const exodus = actual.features.find((feature) => feature.id === 'exodus')!;
    expect(exodus.properties.stops.map((stop) => stop.slug)).toEqual([
      'rameses',
      'sinai',
      'jericho',
    ]);
    expect(exodus.properties.name).toBe('The Exodus');
    expect(exodus.properties.stops[1]!.name).toBe('Sinai');
    expect(exodus.properties.eraId).toBe('genesis-exodus');
    expect(exodus.properties.eraName).toBe('Genesis & Exodus');
    expect(exodus.properties.eraOrder).toBe(1);
    expect(exodus.properties.order).toBe(3);
    expect(journeys(out, 'vi').features.find((feature) => feature.id === 'exodus')!.properties.eraName).toBe(
      'Sáng Thế & Xuất Hành',
    );
  });

  test('journey artifacts throw when an era is missing', () => {
    expect(() =>
      buildPlaceArtifacts({
        ...PLACES_SOURCE,
        journeyEras: PLACES_SOURCE.journeyEras.filter((entry) => entry.id !== 'genesis-exodus'),
      }),
    ).toThrow(/references unknown era "genesis-exodus"/);
  });

  test('traditions reference existing places and allow multiple claims', () => {
    const out = buildPlaceArtifacts(PLACES_SOURCE);
    const placeSlugs = new Set(PLACES_SOURCE.places.map((place) => place.slug));

    for (const locale of ['vi', 'en'] as const) {
      const artifact = traditions(out, locale);
      expect(artifact).toHaveLength(SEED_COUNTS.traditions);
      for (const tradition of artifact) {
        expect(placeSlugs.has(tradition.placeSlug)).toBe(true);
        expect(tradition.claim.length).toBeGreaterThan(0);
        expect(tradition.siteName.length).toBeGreaterThan(0);
      }
    }

    const jerusalemClaims = traditions(out, 'en').filter(
      (tradition) => tradition.placeSlug === 'jerusalem',
    );
    expect(jerusalemClaims.map((claim) => claim.id)).toEqual([
      'tradition-garden-tomb',
      'tradition-holy-sepulchre',
    ]);
    expect(traditions(out, 'vi').find((claim) => claim.id === 'tradition-nativity')!.claim).toBe(
      'Nhà thờ Giáng Sinh',
    );
  });

  test('manifest matches the v6 contract with counts and dataset paths', () => {
    const manifest = JSON.parse(
      buildPlaceArtifacts(PLACES_SOURCE).files['manifest.json'],
    ) as PlacesManifest;

    expect(manifest.schemaVersion).toBe(6);
    expect(manifest.version).toMatch(/^[0-9a-f]{8}$/);
    expect(manifest.defaultLocale).toBe('en');
    expect(manifest.locales).toEqual(['vi', 'en']);
    expect(manifest.referenceNumbering).toBe('editorial');
    expect(manifest.datasets.places).toMatchObject({
      license: 'proprietary',
      attribution: 'Elora illustrative seed data; not a verified gazetteer.',
      locales: { vi: '/data/places/vi.json', en: '/data/places/en.json' },
    });
    expect(manifest.datasets.modernSites).toMatchObject({
      license: 'proprietary',
      attribution: 'Elora illustrative seed data; not a verified gazetteer.',
      locales: {
        vi: '/data/modern-sites/vi.json',
        en: '/data/modern-sites/en.json',
      },
    });
    expect(manifest.datasets.pending.locales.en).toBe('/data/pending/en.json');
    expect(manifest.datasets.lines.locales.vi).toBe('/data/lines/vi.json');
    expect(manifest.datasets.books.locales.en).toBe('/data/books/en.json');
    expect(manifest.datasets.journeys.locales.vi).toBe('/data/journeys/vi.json');
    expect(manifest.datasets.traditions.locales.en).toBe('/data/traditions/en.json');
    expect(manifest.datasets.references.path).toBe('/data/references.json');
    expect(manifest.counts).toEqual(SEED_COUNTS);
  });

  test('generation is deterministic in bytes across regenerations', async () => {
    const first = await makeTempDir();
    const second = await makeTempDir();

    const firstRun = await generatePlaceData({ outDir: first, log: () => {} });
    const secondRun = await generatePlaceData({ outDir: second, log: () => {} });

    expect(firstRun.version).toBe(secondRun.version);
    expect(await readArtifacts(first)).toEqual(await readArtifacts(second));
  });

  test('every manifest dataset path exists after generation', async () => {
    const outDir = await makeTempDir();
    await generatePlaceData({ outDir, log: () => {} });

    const manifest = JSON.parse(
      await readFile(join(outDir, 'manifest.json'), 'utf8'),
    ) as PlacesManifest;
    const entries = await readdir(outDir);
    expect(entries).toContain('manifest.json');

    const expectedLengths: Record<string, number> = {
      places: manifest.counts.mapped,
      modernSites: manifest.counts.modernSites,
      pending: manifest.counts.pending,
      lines: manifest.counts.lines,
      books: manifest.counts.books,
      journeys: manifest.counts.journeys,
      traditions: manifest.counts.traditions,
    };

    for (const key of ['places', 'modernSites', 'pending', 'lines', 'books', 'journeys', 'traditions'] as const) {
      const dataset = manifest.datasets[key];
      expect(entries).toContain(key === 'modernSites' ? 'modern-sites' : key);
      for (const locale of manifest.locales) {
        const path = dataset.locales[locale as PlaceLocale];
        const payload = JSON.parse(
          await readFile(join(outDir, path.replace(/^\/data\//, '')), 'utf8'),
        );
        const length = Array.isArray(payload) ? payload.length : payload.features.length;
        expect(length).toBe(expectedLengths[key]!);
      }
    }

    const references = JSON.parse(
      await readFile(
        join(outDir, manifest.datasets.references.path.replace(/^\/data\//, '')),
        'utf8',
      ),
    ) as unknown[];
    expect(references).toHaveLength(manifest.counts.references);
  });

  test('refuses to write when validation fails', async () => {
    const outDir = await makeTempDir();
    await expect(
      generatePlaceData({
        outDir,
        source: {
          modernSites: [{ ...PLACES_SOURCE.modernSites[0]!, coordinates: [999, 999] }],
          places: PLACES_SOURCE.places,
        },
        log: () => {},
      }),
    ).rejects.toThrow(/longitude/);
    expect(await readdir(outDir)).toEqual([]);
  });
});
