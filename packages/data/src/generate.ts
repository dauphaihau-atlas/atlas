import { createHash } from 'node:crypto';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_PLACE_LOCALE,
  PLACE_LOCALES,
  type ModernSite,
  type PlaceFeatureCollection,
  type PlaceLocale,
  type PlaceRecord,
  type PlacesManifest,
  type PlacesSource,
} from './schema';
import { PLACES_SOURCE } from './sources/places';
import {
  primaryIdentification,
  summarizeSource,
  validateSource,
  type ValidatedPlacesSource,
} from './validate';

const SCHEMA_VERSION = 2 as const;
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
 * Locale-independent projection of the source, used for the content version.
 * Places, their identifications and modern sites are sorted so the hash does
 * not depend on source order.
 */
function canonicalSharedSource(source: PlacesSource): string {
  const places = [...source.places]
    .sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0))
    .map((place) => ({
      slug: place.slug,
      category: place.category,
      tier: place.tier,
      externalIds: place.externalIds,
      identifications: [...place.identifications]
        .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
        .map((identification) => ({
          id: identification.id,
          modernSiteId: identification.modernSiteId,
          status: identification.status,
          confidence: identification.confidence,
          primary: identification.primary === true,
        })),
    }));

  const modernSites = [...source.modernSites]
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .map((site) => ({
      id: site.id,
      coordinates: [site.coordinates[0], site.coordinates[1]],
      precisionMeters: site.precisionMeters,
      coordSource: site.coordSource,
    }));

  return JSON.stringify({ modernSites, places });
}

/** First 8 hex chars of the SHA-256 of the canonical shared source. */
export function computeVersion(source: PlacesSource): string {
  return createHash('sha256').update(canonicalSharedSource(source)).digest('hex').slice(0, 8);
}

function buildFeatureCollection(
  source: PlacesSource,
  locale: PlaceLocale,
): PlaceFeatureCollection {
  const sitesById = new Map(source.modernSites.map((site) => [site.id, site]));
  const features = source.places
    .filter((place) => primaryIdentification(place) !== undefined)
    .sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0))
    .map((place) => {
      const identification = primaryIdentification(place)!;
      const site = sitesById.get(identification.modernSiteId);
      if (!site) {
        throw new Error(
          `Place "${place.slug}" references unknown modern site "${identification.modernSiteId}"`,
        );
      }

      return {
        type: 'Feature' as const,
        id: place.slug,
        geometry: {
          type: 'Point' as const,
          coordinates: [site.coordinates[0], site.coordinates[1]] as [number, number],
        },
        properties: {
          slug: place.slug,
          name: place.name[locale],
          category: place.category,
          tier: place.tier,
          identification: {
            id: identification.id,
            modernSiteId: identification.modernSiteId,
            status: identification.status,
            confidence: identification.confidence,
          },
          identificationCount: place.identifications.length,
        },
      };
    });

  return { type: 'FeatureCollection', features };
}

/** Deterministic 2-space JSON with a trailing newline. */
function toJson(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

/**
 * Build every artifact in memory without touching the filesystem. Callers
 * should validate first; the output is a pure function of the source.
 */
export function buildPlaceArtifacts(source: PlacesSource): PlaceArtifacts {
  const version = computeVersion(source);

  const files: Record<string, string> = {};
  for (const locale of PLACE_LOCALES) {
    files[`places/${locale}.json`] = toJson(buildFeatureCollection(source, locale));
  }

  const locales = {} as Record<PlaceLocale, string>;
  for (const locale of PLACE_LOCALES) {
    locales[locale] = `/data/places/${locale}.json`;
  }

  const mapped = source.places.filter((place) => primaryIdentification(place) !== undefined).length;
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
    counts: {
      places: source.places.length,
      mapped,
      pending: source.places.length - mapped,
      identifications: source.places.reduce(
        (total, place) => total + place.identifications.length,
        0,
      ),
      modernSites: source.modernSites.length,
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
export async function generatePlaceData(
  options: {
    outDir?: string;
    source?: unknown;
    log?: (message: string) => void;
  } = {},
): Promise<{
  outDir: string;
  version: string;
  modernSites: ModernSite[];
  places: PlaceRecord[];
}> {
  const { outDir = dataOutputDir(), source = PLACES_SOURCE, log = console.log } = options;
  const validated: ValidatedPlacesSource = validateSource(source);
  const artifacts = buildPlaceArtifacts(validated);

  await mkdir(join(outDir, 'places'), { recursive: true });
  for (const [relativePath, contents] of Object.entries(artifacts.files)) {
    await writeAtomic(join(outDir, relativePath), contents);
  }

  log(`Wrote ${summarizeSource(validated)} (version ${artifacts.version}) to ${outDir}`);
  return {
    outDir,
    version: artifacts.version,
    modernSites: validated.modernSites,
    places: validated.places,
  };
}

if (import.meta.main) {
  await generatePlaceData();
}
