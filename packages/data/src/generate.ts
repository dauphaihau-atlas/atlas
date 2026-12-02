import { createHash } from 'node:crypto';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_PLACE_LOCALE,
  PLACE_LOCALES,
  type PlaceFeatureCollection,
  type PlaceLocale,
  type PlaceRecord,
  type PlacesManifest,
} from './schema';
import { PLACES_SOURCE } from './sources/places';
import { summarizePlaces, validatePlaces } from './validate';

const SCHEMA_VERSION = 1 as const;
const LICENSE = 'proprietary';
/**
 * The seed is illustrative, not a verified gazetteer; the manifest says so
 * to every consumer instead of inventing provenance.
 */
const ATTRIBUTION = 'Elora illustrative seed data; not a verified gazetteer.';

/** Built artifacts for the static site's `public/data` directory. */
export interface PlaceArtifacts {
  manifest: PlacesManifest;
  version: string;
  /** Path relative to the output directory -> file contents. */
  files: Record<string, string>;
}

export function dataOutputDir(): string {
  return fileURLToPath(new URL('../../../apps/app/public/data/', import.meta.url));
}

/**
 * Locale-independent projection of the catalog, used for the content version.
 * Sorted by slug so the hash does not depend on source order.
 */
function canonicalSharedPlaces(places: readonly PlaceRecord[]): string {
  const sorted = [...places].sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
  return JSON.stringify(
    sorted.map((place) => ({
      slug: place.slug,
      category: place.category,
      confidence: place.confidence,
      tier: place.tier,
      coordinates: [place.coordinates[0], place.coordinates[1]],
    })),
  );
}

/** First 8 hex chars of the SHA-256 of the canonical shared records. */
export function computeVersion(places: readonly PlaceRecord[]): string {
  return createHash('sha256').update(canonicalSharedPlaces(places)).digest('hex').slice(0, 8);
}

function buildFeatureCollection(
  places: readonly PlaceRecord[],
  locale: PlaceLocale,
): PlaceFeatureCollection {
  const sorted = [...places].sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));

  return {
    type: 'FeatureCollection',
    features: sorted.map((place) => ({
      type: 'Feature',
      id: place.slug,
      geometry: { type: 'Point', coordinates: [place.coordinates[0], place.coordinates[1]] },
      properties: {
        slug: place.slug,
        name: place.name[locale],
        category: place.category,
        confidence: place.confidence,
        tier: place.tier,
      },
    })),
  };
}

/** Deterministic 2-space JSON with a trailing newline. */
function toJson(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

/**
 * Build every artifact in memory without touching the filesystem. Callers
 * should validate first; the output is a pure function of the input records.
 */
export function buildPlaceArtifacts(places: readonly PlaceRecord[]): PlaceArtifacts {
  const version = computeVersion(places);

  const files: Record<string, string> = {};
  for (const locale of PLACE_LOCALES) {
    files[`places/${locale}.json`] = toJson(buildFeatureCollection(places, locale));
  }

  const locales = {} as Record<PlaceLocale, string>;
  for (const locale of PLACE_LOCALES) {
    locales[locale] = `/data/places/${locale}.json`;
  }

  const manifest: PlacesManifest = {
    schemaVersion: SCHEMA_VERSION,
    version,
    defaultLocale: DEFAULT_PLACE_LOCALE,
    locales: [...PLACE_LOCALES],
    datasets: {
      places: {
        license: LICENSE,
        attribution: ATTRIBUTION,
        locales,
      },
    },
  };
  files['manifest.json'] = toJson(manifest);

  return { manifest, version, files };
}

async function writeAtomic(target: string, contents: string): Promise<void> {
  const temp = `${target}.${process.pid}.tmp`;
  await writeFile(temp, contents, 'utf8');
  await rename(temp, target);
}

/** Validate, build, and write all artifacts atomically. No writes on failure. */
export async function generatePlaceData(options: {
  outDir?: string;
  source?: readonly unknown[];
  log?: (message: string) => void;
} = {}): Promise<{ outDir: string; version: string; places: PlaceRecord[] }> {
  const { outDir = dataOutputDir(), source = PLACES_SOURCE, log = console.log } = options;
  const places = validatePlaces(source);
  const artifacts = buildPlaceArtifacts(places);

  await mkdir(join(outDir, 'places'), { recursive: true });
  for (const [relativePath, contents] of Object.entries(artifacts.files)) {
    await writeAtomic(join(outDir, relativePath), contents);
  }

  log(`Wrote ${summarizePlaces(places)} (version ${artifacts.version}) to ${outDir}`);
  return { outDir, version: artifacts.version, places };
}

if (import.meta.main) {
  await generatePlaceData();
}
