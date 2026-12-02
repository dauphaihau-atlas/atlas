import {
  afterEach, describe, expect, test, 
} from 'bun:test';
import {
  mkdtemp, readFile, readdir, rm, 
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { buildPlaceArtifacts, computeVersion, generatePlaceData } from './generate';
import type { PlaceFeatureCollection, PlaceLocale, PlacesManifest } from './schema';
import { PLACES_SOURCE } from './sources/places';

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

describe('place artifacts', () => {
  test('version is the first 8 hex chars and ignores source order', () => {
    const version = computeVersion(PLACES_SOURCE);
    expect(version).toMatch(/^[0-9a-f]{8}$/);
    expect(computeVersion([...PLACES_SOURCE].reverse())).toBe(version);
  });

  test('every locale contains all 30 places localized, sorted by slug', () => {
    const { files } = buildPlaceArtifacts(PLACES_SOURCE);

    for (const locale of ['vi', 'en'] as const) {
      const collection = JSON.parse(files[`places/${locale}.json`]) as PlaceFeatureCollection;
      expect(collection.type).toBe('FeatureCollection');
      expect(collection.features).toHaveLength(30);
      const slugs = collection.features.map((feature) => feature.id);
      expect(slugs).toEqual([...slugs].sort());
      const first = collection.features[0];
      expect(first).toBeDefined();
      expect(first!.properties.name).toBe(
        PLACES_SOURCE.find((place) => place.slug === first!.id)!.name[locale],
      );
    }
  });

  test('every localized feature carries a tier between 1 and 3', () => {
    const { files } = buildPlaceArtifacts(PLACES_SOURCE);

    for (const locale of ['vi', 'en'] as const) {
      const collection = JSON.parse(files[`places/${locale}.json`]) as PlaceFeatureCollection;

      for (const feature of collection.features) {
        expect([1, 2, 3]).toContain(feature.properties.tier);
      }
    }
  });

  test('version changes when an editorial tier changes', () => {
    const changed = PLACES_SOURCE.map((place) =>
      place.slug === 'jerusalem' ? { ...place, tier: 3 as const } : place,
    );

    expect(computeVersion(changed)).not.toBe(computeVersion(PLACES_SOURCE));
  });

  test('manifest matches the public contract', () => {
    const manifest = JSON.parse(buildPlaceArtifacts(PLACES_SOURCE).files['manifest.json']) as PlacesManifest;

    expect(manifest.schemaVersion).toBe(1);
    expect(manifest.version).toMatch(/^[0-9a-f]{8}$/);
    expect(manifest.defaultLocale).toBe('en');
    expect(manifest.locales).toEqual(['vi', 'en']);
    expect(manifest.datasets.places).toMatchObject({
      license: 'proprietary',
      attribution: 'Elora illustrative seed data; not a verified gazetteer.',
      locales: { vi: '/data/places/vi.json', en: '/data/places/en.json' },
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

    const manifest = JSON.parse(await readFile(join(outDir, 'manifest.json'), 'utf8')) as PlacesManifest;
    const entries = await readdir(outDir);
    expect(entries).toContain('manifest.json');
    expect(entries).toContain('places');

    for (const locale of manifest.locales) {
      const path = manifest.datasets.places.locales[locale as PlaceLocale];
      const file = join(outDir, path.replace(/^\/data\//, ''));
      const collection = JSON.parse(await readFile(file, 'utf8')) as PlaceFeatureCollection;
      expect(collection.features).toHaveLength(30);
    }
  });

  test('refuses to write when validation fails', async () => {
    const outDir = await makeTempDir();
    await expect(
      generatePlaceData({
        outDir,
        source: [{ ...PLACES_SOURCE[0], coordinates: [999, 999] }],
        log: () => {},
      }),
    ).rejects.toThrow(/longitude/);
    expect(await readdir(outDir)).toEqual([]);
  });
});
