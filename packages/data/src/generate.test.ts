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
  Identification,
  PlaceFeatureCollection,
  PlaceLocale,
  PlaceRecord,
  PlacesManifest,
  PlacesSource,
} from './schema';
import { PLACES_SOURCE } from './sources/places';
import { validateSource } from './validate';

const jerusalem = PLACES_SOURCE.places.find((place) => place.slug === 'jerusalem')!;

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
  const files: Record<string, string> = {};
  for (const file of ['manifest.json', 'places/vi.json', 'places/en.json']) {
    files[file] = await readFile(join(outDir, file), 'utf8');
  }
  return files;
}

function sourceWithPlace(overrides: Partial<PlaceRecord>): PlacesSource {
  return {
    modernSites: [...PLACES_SOURCE.modernSites],
    places: PLACES_SOURCE.places.map((place) =>
      place.slug === 'jerusalem' ? { ...place, ...overrides } : place,
    ),
  };
}

function collection(out: PlaceArtifacts, locale: PlaceLocale) {
  return JSON.parse(out.files[`places/${locale}.json`]) as PlaceFeatureCollection;
}

describe('place artifacts', () => {
  test('version is the first 8 hex chars and ignores source order', () => {
    const version = computeVersion(PLACES_SOURCE);
    expect(version).toMatch(/^[0-9a-f]{8}$/);
    expect(
      computeVersion({
        modernSites: [...PLACES_SOURCE.modernSites].reverse(),
        places: [...PLACES_SOURCE.places].reverse(),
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
      modernSites: [
        ...PLACES_SOURCE.modernSites,
        { id: 'site-jerusalem-alt', coordinates: [35.3, 31.8] },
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
      modernSites: PLACES_SOURCE.modernSites.map((site) =>
        site.id === 'site-jerusalem' ? { ...site, coordinates: [35.2138, 31.7684] } : site,
      ),
      places: PLACES_SOURCE.places,
    };

    expect(computeVersion(moved)).not.toBe(computeVersion(PLACES_SOURCE));
  });

  test('version changes when optional site metadata changes', () => {
    const withSource: PlacesSource = {
      modernSites: PLACES_SOURCE.modernSites.map((site) =>
        site.id === 'site-jerusalem' ? { ...site, precisionMeters: 100, coordSource: 'manual' } : site,
      ),
      places: PLACES_SOURCE.places,
    };

    expect(computeVersion(withSource)).not.toBe(computeVersion(PLACES_SOURCE));
  });

  test('every locale contains all 30 mapped places localized, sorted by slug', () => {
    const out = buildPlaceArtifacts(PLACES_SOURCE);

    for (const locale of ['vi', 'en'] as const) {
      const features = collection(out, locale);
      expect(features.type).toBe('FeatureCollection');
      expect(features.features).toHaveLength(30);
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
      identificationCount: 1,
    });
    expect(Object.keys(feature.properties).sort()).toEqual([
      'category',
      'identification',
      'identificationCount',
      'name',
      'slug',
      'tier',
    ]);
  });

  test('every localized feature carries a tier between 1 and 3', () => {
    const out = buildPlaceArtifacts(PLACES_SOURCE);

    for (const locale of ['vi', 'en'] as const) {
      for (const feature of collection(out, locale).features) {
        expect([1, 2, 3]).toContain(feature.properties.tier);
      }
    }
  });

  test('pending places are omitted from features and exposed in counts', () => {
    const pendingPlace: PlaceRecord = {
      slug: 'pending-place',
      name: { vi: 'Nơi chờ', en: 'Pending place' },
      category: 'city',
      tier: 3,
      identifications: [],
    };
    const source: PlacesSource = {
      modernSites: PLACES_SOURCE.modernSites,
      places: [...PLACES_SOURCE.places, pendingPlace],
    };
    const out = buildPlaceArtifacts(source);

    expect(collection(out, 'en').features).toHaveLength(30);
    expect(
      collection(out, 'en').features.some((feature) => feature.id === 'pending-place'),
    ).toBe(false);
    expect(out.manifest.counts).toEqual({
      places: 31,
      mapped: 30,
      pending: 1,
      identifications: 30,
      modernSites: 30,
    });
  });

  test('one modern site can back several places with shared geometry', () => {
    const shared: PlaceRecord = {
      slug: 'shared-view',
      name: { vi: 'Góc nhìn chung', en: 'Shared view' },
      category: 'landmark',
      tier: 2,
      identifications: [
        {
          ...jerusalem.identifications[0]!,
          id: 'identification-shared-view',
        },
      ],
    };
    const source: PlacesSource = {
      modernSites: [PLACES_SOURCE.modernSites.find((site) => site.id === 'site-jerusalem')!],
      places: [jerusalem, shared],
    };
    const artifacts = buildPlaceArtifacts(validateSource(source));
    const features = collection(artifacts, 'en').features;

    expect(features).toHaveLength(2);
    expect(features.map((feature) => feature.geometry)).toEqual([
      { type: 'Point', coordinates: [35.2137, 31.7683] },
      { type: 'Point', coordinates: [35.2137, 31.7683] },
    ]);
    expect(artifacts.manifest.counts).toMatchObject({ places: 2, mapped: 2, modernSites: 1 });
  });

  test('geometry and identification come from the primary identification', () => {
    const alternate: Identification = {
      id: 'identification-jerusalem-alt',
      modernSiteId: 'site-jerusalem-alt',
      status: 'proposed',
      confidence: 'medium',
      primary: true,
    };
    const source: PlacesSource = {
      modernSites: [
        ...PLACES_SOURCE.modernSites,
        { id: 'site-jerusalem-alt', coordinates: [35.3, 31.8] },
      ],
      places: PLACES_SOURCE.places.map((place) =>
        place.slug === 'jerusalem'
          ? {
            ...place,
            identifications: [
              { ...place.identifications[0]!, primary: false },
              alternate,
            ],
          }
          : place,
      ),
    };
    const artifacts = buildPlaceArtifacts(validateSource(source));
    const feature = collection(artifacts, 'en').features.find(
      (entry) => entry.id === 'jerusalem',
    )!;

    expect(feature.geometry.coordinates).toEqual([35.3, 31.8]);
    expect(feature.properties.identification).toEqual({
      id: 'identification-jerusalem-alt',
      modernSiteId: 'site-jerusalem-alt',
      status: 'proposed',
      confidence: 'medium',
    });
    expect(feature.properties.identificationCount).toBe(2);
  });

  test('manifest matches the v2 public contract with counts', () => {
    const manifest = JSON.parse(
      buildPlaceArtifacts(PLACES_SOURCE).files['manifest.json'],
    ) as PlacesManifest;

    expect(manifest.schemaVersion).toBe(2);
    expect(manifest.version).toMatch(/^[0-9a-f]{8}$/);
    expect(manifest.defaultLocale).toBe('en');
    expect(manifest.locales).toEqual(['vi', 'en']);
    expect(manifest.datasets.places).toMatchObject({
      license: 'proprietary',
      attribution: 'Elora illustrative seed data; not a verified gazetteer.',
      locales: { vi: '/data/places/vi.json', en: '/data/places/en.json' },
    });
    expect(manifest.counts).toEqual({
      places: 30,
      mapped: 30,
      pending: 0,
      identifications: 30,
      modernSites: 30,
    });
  });

  test('generation is deterministic in bytes across regenerations', async () => {
    const first = await makeTempDir();
    const second = await makeTempDir();

    const firstRun = await generatePlaceData({ outDir: first, log: () => {} });
    const secondRun = await generatePlaceData({ outDir: second, log: () => {} });

    expect(firstRun.version).toBe(secondRun.version);
    expect(await readArtifacts(first)).toEqual(await readArtifacts(second));
  });

  test('manifest locale paths exist after generation', async () => {
    const outDir = await makeTempDir();
    await generatePlaceData({ outDir, log: () => {} });

    const manifest = JSON.parse(
      await readFile(join(outDir, 'manifest.json'), 'utf8'),
    ) as PlacesManifest;
    const entries = await readdir(outDir);
    expect(entries).toContain('manifest.json');
    expect(entries).toContain('places');

    for (const locale of manifest.locales) {
      const path = manifest.datasets.places.locales[locale as PlaceLocale];
      const file = join(outDir, path.replace(/^\/data\//, ''));
      const features = JSON.parse(await readFile(file, 'utf8')) as PlaceFeatureCollection;
      expect(features.features).toHaveLength(manifest.counts.mapped);
    }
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
