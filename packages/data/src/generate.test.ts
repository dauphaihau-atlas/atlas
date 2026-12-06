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
  PendingPlaceRecord,
  PlaceFeatureCollection,
  PlaceLineFeatureCollection,
  PlaceLocale,
  PlaceRecord,
  PlacesManifest,
  PlacesSource,
  Reference,
} from './schema';
import {
  FIXTURE_MODERN_SITES,
  FIXTURE_PLACES,
  FIXTURE_SOURCE,
} from './test/fixture';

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
  const keys = Object.keys(buildPlaceArtifacts(FIXTURE_SOURCE).files);
  const files: Record<string, string> = {};
  for (const file of keys) {
    files[file] = await readFile(join(outDir, file), 'utf8');
  }
  return files;
}

function sourceWithPlaces(places: PlaceRecord[]): PlacesSource {
  return { ...FIXTURE_SOURCE, places };
}

function sourceWithPlace(overrides: Partial<PlaceRecord>): PlacesSource {
  return sourceWithPlaces(
    FIXTURE_SOURCE.places.map((place) =>
      place.slug === 'alpha' ? { ...place, ...overrides } : place,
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

function references(out: PlaceArtifacts): Reference[] {
  return JSON.parse(out.files['references.json']) as Reference[];
}

const mappedCount = FIXTURE_SOURCE.places.filter(
  (place) => place.identifications.some((identification) => identification.primary === true),
).length;

describe('place artifacts', () => {
  test('version is the first 8 hex chars and ignores source order', () => {
    const version = computeVersion(FIXTURE_SOURCE);
    expect(version).toMatch(/^[0-9a-f]{8}$/);
    expect(
      computeVersion({
        ...FIXTURE_SOURCE,
        modernSites: [...FIXTURE_SOURCE.modernSites].reverse(),
        places: [...FIXTURE_SOURCE.places].reverse(),
        books: [...FIXTURE_SOURCE.books].reverse(),
        references: [...FIXTURE_SOURCE.references].reverse(),
        journeyEras: [...FIXTURE_SOURCE.journeyEras].reverse(),
        journeys: [...FIXTURE_SOURCE.journeys].reverse(),
      }),
    ).toBe(version);
  });

  test('version changes when a tier changes', () => {
    expect(computeVersion(sourceWithPlace({ tier: 3 }))).not.toBe(
      computeVersion(FIXTURE_SOURCE),
    );
  });

  test('version changes when an identification confidence or status changes', () => {
    const base = computeVersion(FIXTURE_SOURCE);
    const identification = FIXTURE_PLACES[0]!.identifications[0]!;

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
      ...FIXTURE_SOURCE,
      modernSites: [
        ...FIXTURE_SOURCE.modernSites,
        {
          id: 'site-alpha-alt',
          name: { vi: 'Nơi An-pha (khác)', en: 'Alpha Site (alternate)' },
          coordinates: [35.3, 31.8],
        },
      ],
      places: [
        {
          ...first!,
          identifications: [
            { ...first!.identifications[0]!, primary: false },
            {
              id: 'identification-alpha-alt',
              modernSiteId: 'site-alpha-alt',
              status: 'proposed',
              confidence: 'medium',
              primary: true,
            },
          ],
        },
        ...rest,
      ],
    };

    expect(computeVersion(primaryMoved)).not.toBe(computeVersion(FIXTURE_SOURCE));
  });

  test('version changes when a modern site coordinate changes', () => {
    const moved: PlacesSource = {
      ...FIXTURE_SOURCE,
      modernSites: FIXTURE_SOURCE.modernSites.map((site) =>
        site.id === 'site-alpha' ? { ...site, coordinates: [35.2138, 31.7684] } : site,
      ),
    };

    expect(computeVersion(moved)).not.toBe(computeVersion(FIXTURE_SOURCE));
  });

  test('version changes when optional site metadata changes', () => {
    const withSource: PlacesSource = {
      ...FIXTURE_SOURCE,
      modernSites: FIXTURE_SOURCE.modernSites.map((site) =>
        site.id === 'site-alpha' ? { ...site, precisionMeters: 250, coordSource: 'osm' } : site,
      ),
    };

    expect(computeVersion(withSource)).not.toBe(computeVersion(FIXTURE_SOURCE));
  });

  test('version changes when place geometry, a book, a reference, a journey or a tradition changes', () => {
    const base = computeVersion(FIXTURE_SOURCE);

    const movedLine: PlacesSource = {
      ...FIXTURE_SOURCE,
      places: FIXTURE_SOURCE.places.map((place) =>
        place.slug === 'river' && place.geometry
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
      ...FIXTURE_SOURCE,
      books: FIXTURE_SOURCE.books.map((book) =>
        book.id === 'genesis' ? { ...book, order: 2 } : book,
      ),
    };
    expect(computeVersion(reorderedBook)).not.toBe(base);

    const deuterocanonical: PlacesSource = {
      ...FIXTURE_SOURCE,
      books: FIXTURE_SOURCE.books.map((book) =>
        book.id === 'genesis' ? { ...book, deuterocanonical: true } : book,
      ),
    };
    expect(computeVersion(deuterocanonical)).not.toBe(base);

    const retargetedReference: PlacesSource = {
      ...FIXTURE_SOURCE,
      references: FIXTURE_SOURCE.references.map((reference) =>
        reference.id === 'ref-alpha'
          ? { ...reference, placeSlugs: ['beta'] }
          : reference,
      ),
    };
    expect(computeVersion(retargetedReference)).not.toBe(base);

    const alteredJourney: PlacesSource = {
      ...FIXTURE_SOURCE,
      journeys: FIXTURE_SOURCE.journeys.map((journey) =>
        journey.id === 'journey-alpha'
          ? { ...journey, stopSlugs: ['alpha', 'gamma'] }
          : journey,
      ),
    };
    expect(computeVersion(alteredJourney)).not.toBe(base);
  });

  test('every locale contains all mapped places localized, sorted by slug', () => {
    const out = buildPlaceArtifacts(FIXTURE_SOURCE);

    for (const locale of ['vi', 'en'] as const) {
      const features = collection(out, locale);
      expect(features.type).toBe('FeatureCollection');
      expect(features.features).toHaveLength(mappedCount);
      const slugs = features.features.map((feature) => feature.id);
      expect(slugs).toEqual([...slugs].sort());
      for (const feature of features.features) {
        const sourcePlace = FIXTURE_SOURCE.places.find((place) => place.slug === feature.id)!;
        expect(feature.properties.name).toBe(
          sourcePlace.name[locale] ?? sourcePlace.name.en,
        );
      }
    }
  });

  test('falls back to English when a Vietnamese place or site name is absent', () => {
    const out = buildPlaceArtifacts(FIXTURE_SOURCE);

    const beta = collection(out, 'vi').features.find((feature) => feature.id === 'beta')!;
    expect(beta.properties.name).toBe('Beta');
    expect(modernSites(out, 'vi').find((site) => site.id === 'site-beta')!.name).toBe(
      'Beta Site',
    );
    expect(modernSites(out, 'en').find((site) => site.id === 'site-beta')!.name).toBe(
      'Beta Site',
    );
  });

  test('keeps the English name as a Vietnamese search alias', () => {
    const feature = collection(buildPlaceArtifacts(FIXTURE_SOURCE), 'vi').features.find(
      (entry) => entry.id === 'alpha',
    )!;

    expect(feature.properties.name).toBe('An-pha');
    expect(feature.properties.alternativeNames).toEqual([
      'Alpha',
      'Alpha alias',
      'An-pha cổ',
    ]);
  });

  test('serializes alternative names on the feature', () => {
    const feature = collection(buildPlaceArtifacts(FIXTURE_SOURCE), 'en').features.find(
      (entry) => entry.id === 'alpha',
    )!;

    expect(feature.properties.alternativeNames).toEqual(['Alpha alias', 'An-pha cổ']);
    expect(feature.properties.externalIds).toEqual({
      openbible: 'a-alpha',
      wikidata: 'Q1',
    });
    expect(feature.properties.identification.score).toEqual({
      timeTotal: 703,
      voteTotal: 846,
      voteAverage: 24,
      bestPathScore: 673,
    });
    expect(feature.properties.source).toEqual({
      dataset: 'openbible',
      datasetRecordId: 'a-alpha',
      license: 'CC-BY-4.0',
    });
  });

  test('serializes authored biblical context and key references on the feature', () => {
    const out = buildPlaceArtifacts(FIXTURE_SOURCE);
    const en = collection(out, 'en').features.find((entry) => entry.id === 'alpha')!;
    const vi = collection(out, 'vi').features.find((entry) => entry.id === 'alpha')!;

    expect(en.properties.biblicalContext).toBe('Biblical context for Alpha.');
    expect(vi.properties.biblicalContext).toBe('Bối cảnh Kinh Thánh của An-pha.');
    expect(en.properties.keyReferenceIds).toEqual(['ref-alpha']);
  });

  test('feature properties carry the primary identification and its count', () => {
    const out = buildPlaceArtifacts(FIXTURE_SOURCE);
    const feature = collection(out, 'en').features.find(
      (entry) => entry.properties.slug === 'beta',
    )!;

    expect(feature.id).toBe('beta');
    expect(feature.geometry).toEqual({ type: 'Point', coordinates: [35.5, 33] });
    expect(feature.properties.identification).toEqual({
      id: 'identification-beta-primary',
      modernSiteId: 'site-beta',
      status: 'identified',
      confidence: 'medium',
    });
    expect(feature.properties.identificationCount).toBe(2);
    expect(feature.properties.identifications).toEqual([
      {
        id: 'identification-beta-primary',
        modernSiteId: 'site-beta',
        status: 'identified',
        confidence: 'medium',
        primary: true,
      },
      {
        id: 'identification-beta-candidate',
        modernSiteId: 'site-alpha',
        status: 'proposed',
        confidence: 'low',
        primary: false,
      },
    ]);
    expect(Object.keys(feature.properties).sort()).toEqual([
      'alternativeNames',
      'category',
      'identification',
      'identificationCount',
      'identifications',
      'name',
      'slug',
      'tier',
    ]);
  });

  test('the app-facing places file stays point-only and excludes waterways and pending places', () => {
    const out = buildPlaceArtifacts(FIXTURE_SOURCE);

    for (const locale of ['vi', 'en'] as const) {
      for (const feature of collection(out, locale).features) {
        expect([1, 2, 3]).toContain(feature.properties.tier);
        expect(['city', 'region', 'landmark']).toContain(feature.properties.category);
        expect(feature.geometry.type).toBe('Point');
        expect(feature.properties.identificationCount).toBeGreaterThanOrEqual(1);
      }
      const slugs = collection(out, locale).features.map((feature) => feature.id);
      expect(slugs).not.toContain('river');
      expect(slugs).not.toContain('gamma');
    }
  });

  test('pending places and lines are catalogued separately', () => {
    const out = buildPlaceArtifacts(FIXTURE_SOURCE);

    expect(out.manifest.counts.pending).toBe(1);
    expect(pending(out, 'en')).toEqual([
      {
        slug: 'gamma', name: 'Gamma', category: 'landmark', tier: 3,
      },
    ]);
    expect(pending(out, 'vi')[0]!.name).toBe('Ga-ma');

    for (const locale of ['vi', 'en'] as const) {
      const artifact = lines(out, locale);
      expect(artifact.features).toHaveLength(1);
      const [feature] = artifact.features;
      expect(feature!.id).toBe('river');
      expect(feature!.geometry.type).toBe('LineString');
      expect(feature!.geometry.coordinates).toEqual([[35.4, 31], [35.5, 32]]);
      expect(feature!.properties).toEqual({
        slug: 'river',
        name: locale === 'en' ? 'River' : 'Sông',
        category: 'waterway',
        tier: 2,
      });
    }
    expect(out.manifest.counts.lines).toBe(1);
  });

  test('every modern site has a localized name and sites are sorted', () => {
    const out = buildPlaceArtifacts(FIXTURE_SOURCE);

    for (const locale of ['vi', 'en'] as const) {
      const artifact = modernSites(out, locale);
      expect(artifact).toHaveLength(FIXTURE_SOURCE.modernSites.length);
      expect(artifact.map((site) => site.id)).toEqual(
        [...artifact.map((site) => site.id)].sort(),
      );
      expect(artifact.every((site) => site.name.length > 0)).toBe(true);
    }
    expect(modernSites(out, 'vi').find((site) => site.id === 'site-alpha')).toEqual({
      id: 'site-alpha',
      name: 'Nơi An-pha',
      precisionMeters: 100,
      coordSource: 'manual',
      source: {
        dataset: 'openbible',
        datasetRecordId: 'm-alpha',
        license: 'CC-BY-4.0',
        url: 'https://www.openbible.info/geo/modern/m-alpha',
      },
    });
  });

  test('the book list is ordered, localized and keeps deuterocanonical flags', () => {
    const out = buildPlaceArtifacts(FIXTURE_SOURCE);

    for (const locale of ['vi', 'en'] as const) {
      const artifact = books(out, locale);
      expect(artifact).toHaveLength(FIXTURE_SOURCE.books.length);
      expect(artifact.map((book) => book.order)).toEqual(
        FIXTURE_SOURCE.books.map((book) => book.order).sort((left, right) => left - right),
      );
      expect(new Set(artifact.map((book) => book.abbreviation)).size).toBe(artifact.length);
      expect(artifact.every((book) => book.abbreviation.length <= 12)).toBe(true);
    }

    expect(books(out, 'en').find((book) => book.id === 'tobit')).toMatchObject({
      name: 'Tobit',
      deuterocanonical: true,
    });
    expect(books(out, 'vi').find((book) => book.id === 'tobit')!.name).toBe('Tô-bi-a');
  });

  test('references are sorted and preserve the dataset source reference', () => {
    const out = buildPlaceArtifacts(FIXTURE_SOURCE);
    const artifact = references(out);

    expect(artifact).toHaveLength(FIXTURE_SOURCE.references.length);
    expect(artifact.map((reference) => reference.id)).toEqual(
      [...artifact.map((reference) => reference.id)].sort(),
    );
    expect(artifact.find((reference) => reference.id === 'ref-alpha')!.sourceRef).toEqual({
      scheme: 'osis', book: 'Gen', chapter: 1, verse: 1, verseEnd: 3,
    });
    expect(artifact.find((reference) => reference.id === 'ref-alpha')!.journeyIds).toEqual([
      'journey-alpha',
    ]);
  });

  test('journeys resolve mapped stops, era metadata and reference ids', () => {
    const out = buildPlaceArtifacts(FIXTURE_SOURCE);
    const actual = journeys(out, 'en');

    expect(actual.features).toHaveLength(FIXTURE_SOURCE.journeys.length);
    const alpha = actual.features.find((feature) => feature.id === 'journey-alpha')!;
    expect(alpha.properties).toMatchObject({
      id: 'journey-alpha',
      name: 'Alpha Journey',
      eraId: 'era-alpha',
      eraName: 'Alpha Era',
      eraOrder: 1,
      order: 1,
      referenceIds: ['ref-alpha'],
    });
    expect(alpha.properties.stops.map((stop) => stop.slug)).toEqual(['alpha', 'beta']);
    expect(alpha.properties.stops.map((stop) => stop.order)).toEqual([0, 1]);
    expect(alpha.properties.stops.map((stop) => stop.coordinates)).toEqual([
      [35.2, 31.7],
      [35.5, 33],
    ]);
    expect(alpha.geometry.coordinates).toEqual(alpha.properties.stops.map((stop) => stop.coordinates));

    const beta = actual.features.find((feature) => feature.id === 'journey-beta')!;
    expect(beta.properties.referenceIds).toEqual([]);

    expect(journeys(out, 'vi').features.find((feature) => feature.id === 'journey-alpha')!.properties.eraName).toBe(
      'Thời kỳ An-pha',
    );
  });

  test('journey artifacts throw when an era is missing', () => {
    expect(() =>
      buildPlaceArtifacts({
        ...FIXTURE_SOURCE,
        journeyEras: FIXTURE_SOURCE.journeyEras.filter((entry) => entry.id !== 'era-alpha'),
      }),
    ).toThrow(/references unknown era "era-alpha"/);
  });

  test('manifest matches the v8 contract with counts, licenses and dataset paths', () => {
    const manifest = JSON.parse(
      buildPlaceArtifacts(FIXTURE_SOURCE).files['manifest.json'],
    ) as PlacesManifest;

    expect(manifest.schemaVersion).toBe(8);
    expect(manifest.version).toMatch(/^[0-9a-f]{8}$/);
    expect(manifest.defaultLocale).toBe('en');
    expect(manifest.locales).toEqual(['vi', 'en']);
    expect(manifest.referenceNumbering).toEqual({
      source: 'osis',
      display: { vi: 'kpv', en: 'nabre' },
    });
    expect(manifest.sources.map((source) => source.dataset)).toContain('openbible');
    expect(manifest.sources.find((source) => source.dataset === 'openbible')!.license).toBe(
      'CC-BY-4.0',
    );
    expect(manifest.datasets.places).toMatchObject({
      license: 'CC-BY-4.0',
      locales: { vi: '/data/places/vi.json', en: '/data/places/en.json' },
    });
    expect(manifest.datasets.modernSites.locales).toEqual({
      vi: '/data/modern-sites/vi.json',
      en: '/data/modern-sites/en.json',
    });
    expect(manifest.datasets.pending.locales.en).toBe('/data/pending/en.json');
    expect(manifest.datasets.lines.locales.vi).toBe('/data/lines/vi.json');
    expect(manifest.datasets.books.locales.en).toBe('/data/books/en.json');
    expect(manifest.datasets.journeys.license).toBe('proprietary');
    expect(manifest.datasets.references).toMatchObject({
      license: 'CC-BY-4.0',
      path: '/data/references.json',
    });
    expect(manifest.counts).toEqual({
      places: FIXTURE_SOURCE.places.length,
      mapped: mappedCount,
      pending: 1,
      lines: 1,
      identifications: FIXTURE_SOURCE.places.reduce(
        (total, place) => total + place.identifications.length,
        0,
      ),
      modernSites: FIXTURE_SOURCE.modernSites.length,
      books: FIXTURE_SOURCE.books.length,
      references: FIXTURE_SOURCE.references.length,
      journeys: FIXTURE_SOURCE.journeys.length,
    });
  });

  test('generation is deterministic in bytes across regenerations', async () => {
    const first = await makeTempDir();
    const second = await makeTempDir();

    const firstRun = await generatePlaceData({
      outDir: first, source: FIXTURE_SOURCE, log: () => {},
    });
    const secondRun = await generatePlaceData({
      outDir: second, source: FIXTURE_SOURCE, log: () => {},
    });

    expect(firstRun.version).toBe(secondRun.version);
    expect(await readArtifacts(first)).toEqual(await readArtifacts(second));
  });

  test('every manifest dataset path exists after generation', async () => {
    const outDir = await makeTempDir();
    await generatePlaceData({ outDir, source: FIXTURE_SOURCE, log: () => {} });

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
    };

    for (const key of ['places', 'modernSites', 'pending', 'lines', 'books', 'journeys'] as const) {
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

    const refs = JSON.parse(
      await readFile(
        join(outDir, manifest.datasets.references.path!.replace(/^\/data\//, '')),
        'utf8',
      ),
    ) as unknown[];
    expect(refs).toHaveLength(manifest.counts.references);
  });

  test('refuses to write when validation fails', async () => {
    const outDir = await makeTempDir();
    await expect(
      generatePlaceData({
        outDir,
        source: {
          modernSites: [{ ...FIXTURE_MODERN_SITES[0]!, coordinates: [999, 999] }],
          places: [],
        },
        log: () => {},
      }),
    ).rejects.toThrow(/longitude/);
    expect(await readdir(outDir)).toEqual([]);
  });
});
