import { createHash } from 'node:crypto';
import {
  mkdir, rename, writeFile,
} from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_PLACE_LOCALE,
  PLACE_LOCALES,
  type Book,
  type Journey,
  type JourneyFeatureCollection,
  type JourneyStop,
  type LocalizedBook,
  type LocalizedModernSite,
  type ModernSite,
  type PendingPlaceRecord,
  type PlaceDetailRecord,
  type PlaceDetailsRecord,
  type PlaceFacetsRecord,
  type PlaceFeatureCollection,
  type PlaceLineFeatureCollection,
  type PlaceLocale,
  type PlaceRecord,
  type PlacesManifest,
  type PlacesSource,
  type Reference,
} from './schema';
import openBibleLock from '../openbible.lock.json';
import { loadPlacesSource } from './import/openbible';
import {
  isMappedPlace,
  isPendingPlace,
  primaryIdentification,
  summarizeSource,
  validateSource,
  type ValidatedPlacesSource,
} from './validate';

const SCHEMA_VERSION = 9 as const;
/** Bump when the artifact shape changes without a source-data change. */
const ARTIFACT_REVISION = 4 as const;
const OPENBIBLE_LICENSE = 'CC-BY-4.0';
const OSM_LICENSE = 'ODbL-1.0';
const EDITORIAL_LICENSE = 'proprietary';
const OPENBIBLE_ATTRIBUTION = 'OpenBible.info Bible Geocoding Data (CC BY 4.0), adapted by Atlas; Atlas editorial content is separately licensed. Some coordinates derive from OpenStreetMap contributors (ODbL 1.0).';
const EDITORIAL_ATTRIBUTION = 'Atlas editorial content.';

/** Built artifacts for the static site's `public/data` directory. */
export interface PlaceArtifacts {
  manifest: PlacesManifest;
  version: string;
  /** Path relative to the output directory -> file contents. */
  files: Record<string, string>;
}

export function dataOutputDir(): string {
  return fileURLToPath(new URL('../../../public/data/', import.meta.url));
}

function byString(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

/**
 * Locale-independent projection of the source, used for the content version.
 * Every collection is sorted so the hash does not depend on source order.
 * Display strings are included because a renamed place or book is a data
 * change clients must refetch.
 */
function canonicalSharedSource(source: PlacesSource): string {
  const places = [...source.places]
    .sort((left, right) => byString(left.slug, right.slug))
    .map((place) => ({
      slug: place.slug,
      name: place.name,
      category: place.category,
      types: place.types,
      primaryType: place.primaryType,
      tier: place.tier,
      externalIds: place.externalIds,
      alternativeNames: place.alternativeNames ?? [],
      biblicalContext: place.biblicalContext,
      keyReferenceIds: place.keyReferenceIds ?? [],
      source: place.source,
      geometry: place.geometry
        ? {
          type: place.geometry.type,
          coordinates: place.geometry.coordinates.map(([lng, lat]) => [lng, lat]),
        }
        : undefined,
      identifications: [...place.identifications]
        .sort((left, right) => byString(left.id, right.id))
        .map((identification) => ({
          id: identification.id,
          modernSiteId: identification.modernSiteId,
          status: identification.status,
          confidence: identification.confidence,
          primary: identification.primary === true,
          score: identification.score,
          source: identification.source,
        })),
    }));

  const modernSites = [...source.modernSites]
    .sort((left, right) => byString(left.id, right.id))
    .map((site) => ({
      id: site.id,
      name: site.name,
      coordinates: [site.coordinates[0], site.coordinates[1]],
      precisionMeters: site.precisionMeters,
      coordSource: site.coordSource,
      image: site.image,
      source: site.source,
    }));

  const books = [...source.books]
    .sort((left, right) => left.order - right.order || byString(left.id, right.id))
    .map((book) => ({
      id: book.id,
      name: book.name,
      abbreviation: book.abbreviation,
      order: book.order,
      testament: book.testament,
      deuterocanonical: book.deuterocanonical,
    }));

  const references = [...source.references]
    .sort((left, right) => byString(left.id, right.id))
    .map((reference) => ({
      id: reference.id,
      bookId: reference.bookId,
      chapter: reference.chapter,
      verseStart: reference.verseStart,
      verseEnd: reference.verseEnd,
      placeSlugs: reference.placeSlugs,
      journeyIds: reference.journeyIds,
      sourceRef: reference.sourceRef,
      editionRefs: reference.editionRefs,
      source: reference.source,
    }));

  const journeyEras = [...source.journeyEras]
    .sort((left, right) => left.order - right.order || byString(left.id, right.id))
    .map((era) => ({
      id: era.id,
      name: era.name,
      order: era.order,
    }));

  const journeys = [...source.journeys]
    .sort((left, right) => byString(left.id, right.id))
    .map((journey) => ({
      id: journey.id,
      name: journey.name,
      description: journey.description,
      eraId: journey.eraId,
      order: journey.order,
      stopSlugs: journey.stopSlugs,
      referenceIds: journey.referenceIds,
    }));

  return JSON.stringify({
    modernSites, places, books, references, journeyEras, journeys,
  });
}

/** First 8 hex chars of the SHA-256 of the canonical shared source. */
export function computeVersion(source: PlacesSource): string {
  return createHash('sha256')
    .update(`v${SCHEMA_VERSION}:${ARTIFACT_REVISION}:`)
    .update(canonicalSharedSource(source))
    .digest('hex')
    .slice(0, 8);
}

/**
 * Vietnamese display names keep the English name as a search alias, because
 * the localized dataset is the only one the client sees and search/filter
 * match against `name` and `alternativeNames`.
 */
function localizedPlaceNames(
  place: PlaceRecord,
  locale: PlaceLocale,
): { name: string; alternativeNames: string[] } {
  const name = place.name[locale] ?? place.name.en;
  const alternativeNames = place.alternativeNames ?? [];
  if (
    locale !== 'vi'
    || place.name.vi === undefined
    || place.name.vi === place.name.en
  ) {
    return { name, alternativeNames: [...alternativeNames] };
  }

  const merged = [place.name.en, ...alternativeNames];
  return {
    name,
    alternativeNames: merged.filter((value, index) => merged.indexOf(value) === index),
  };
}

function buildFeatureCollection(
  source: PlacesSource,
  locale: PlaceLocale,
): PlaceFeatureCollection {
  const sitesById = new Map(source.modernSites.map((site) => [site.id, site]));
  const features = source.places
    .filter((place) => primaryIdentification(place) !== undefined)
    .sort((left, right) => byString(left.slug, right.slug))
    .map((place) => {
      const identification = primaryIdentification(place)!;
      const site = sitesById.get(identification.modernSiteId);
      if (!site) {
        throw new Error(
          `Place "${place.slug}" references unknown modern site "${identification.modernSiteId}"`,
        );
      }

      const { name, alternativeNames } = localizedPlaceNames(place, locale);

      return {
        type: 'Feature' as const,
        id: place.slug,
        geometry: {
          type: 'Point' as const,
          coordinates: [site.coordinates[0], site.coordinates[1]] as [number, number],
        },
        properties: {
          slug: place.slug,
          name,
          alternativeNames,
          category: place.category,
          types: place.types,
          primaryType: place.primaryType,
          tier: place.tier,
          identification: {
            id: identification.id,
            modernSiteId: identification.modernSiteId,
            status: identification.status,
            confidence: identification.confidence,
            score: identification.score,
          },
        },
      };
    });

  return { type: 'FeatureCollection', features };
}

function buildPlaceDetailsArtifact(
  source: PlacesSource,
  locale: PlaceLocale,
): PlaceDetailsRecord {
  const details: PlaceDetailsRecord = {};

  for (const place of [...source.places].sort((left, right) => byString(left.slug, right.slug))) {
    if (primaryIdentification(place) === undefined) {
      continue;
    }

    const detail: PlaceDetailRecord = {
      identifications: [...place.identifications]
        .sort((left, right) => (
          Number(right.primary === true) - Number(left.primary === true)
          || byString(left.id, right.id)
        ))
        .map((candidate) => ({
          id: candidate.id,
          modernSiteId: candidate.modernSiteId,
          status: candidate.status,
          confidence: candidate.confidence,
          primary: candidate.primary === true,
          score: candidate.score,
        })),
      identificationCount: place.identifications.length,
      biblicalContext: place.biblicalContext?.[locale] ?? place.biblicalContext?.en,
      keyReferenceIds: place.keyReferenceIds,
      externalIds: place.externalIds,
      source: place.source,
    };

    details[place.slug] = detail;
  }

  return details;
}

function buildFacetsArtifact(source: PlacesSource): PlaceFacetsRecord {
  const testamentByBookId = new Map(
    source.books.map((book) => [book.id, book.testament] as const),
  );
  const facets = new Map<string, {
    bookIds: Set<string>;
    testaments: Set<Book['testament']>;
    referenceCount: number;
  }>();

  for (const reference of source.references) {
    const testament = testamentByBookId.get(reference.bookId);

    if (!testament) {
      continue;
    }

    for (const slug of new Set(reference.placeSlugs)) {
      let facet = facets.get(slug);

      if (!facet) {
        facet = { bookIds: new Set(), testaments: new Set(), referenceCount: 0 };
        facets.set(slug, facet);
      }

      facet.bookIds.add(reference.bookId);
      facet.testaments.add(testament);
      facet.referenceCount += 1;
    }
  }

  const artifact: PlaceFacetsRecord = {};

  for (const slug of [...facets.keys()].sort(byString)) {
    const facet = facets.get(slug)!;

    artifact[slug] = {
      bookIds: [...facet.bookIds].sort(byString),
      testaments: (['old', 'new'] as const).filter((testament) => facet.testaments.has(testament)),
      referenceCount: facet.referenceCount,
    };
  }

  return artifact;
}

function buildPendingArtifact(
  source: PlacesSource,
  locale: PlaceLocale,
): PendingPlaceRecord[] {
  return source.places
    .filter(isPendingPlace)
    .sort((left, right) => byString(left.slug, right.slug))
    .map((place) => ({
      slug: place.slug,
      name: place.name[locale] ?? place.name.en,
      category: place.category,
      types: place.types,
      primaryType: place.primaryType,
      tier: place.tier,
    }));
}

function buildLineArtifact(
  source: PlacesSource,
  locale: PlaceLocale,
): PlaceLineFeatureCollection {
  const features = source.places
    .filter((place) => place.geometry !== undefined)
    .sort((left, right) => byString(left.slug, right.slug))
    .map((place) => ({
      type: 'Feature' as const,
      id: place.slug,
      geometry: {
        type: 'LineString' as const,
        coordinates: place.geometry!.coordinates.map(([lng, lat]) => [lng, lat] as [number, number]),
      },
      properties: {
        slug: place.slug,
        name: place.name[locale] ?? place.name.en,
        category: place.category,
        tier: place.tier,
      },
    }));

  return { type: 'FeatureCollection', features };
}

function buildModernSitesArtifact(
  source: PlacesSource,
  locale: PlaceLocale,
): LocalizedModernSite[] {
  return [...source.modernSites]
    .sort((left, right) => byString(left.id, right.id))
    .map((site: ModernSite) => ({
      id: site.id,
      name: site.name[locale] ?? site.name.en,
      precisionMeters: site.precisionMeters,
      coordSource: site.coordSource,
      image: site.image,
      source: site.source,
    }));
}

function buildBooksArtifact(source: PlacesSource, locale: PlaceLocale): LocalizedBook[] {
  return [...source.books]
    .sort((left, right) => left.order - right.order || byString(left.id, right.id))
    .map((book: Book) => ({
      id: book.id,
      name: book.name[locale],
      abbreviation: book.abbreviation[locale],
      order: book.order,
      testament: book.testament,
      deuterocanonical: book.deuterocanonical,
    }));
}

function buildReferencesArtifact(source: PlacesSource): Reference[] {
  return [...source.references]
    .sort((left, right) => byString(left.id, right.id))
    .map((reference) => ({
      id: reference.id,
      bookId: reference.bookId,
      chapter: reference.chapter,
      verseStart: reference.verseStart,
      verseEnd: reference.verseEnd,
      placeSlugs: reference.placeSlugs,
      journeyIds: reference.journeyIds,
    }));
}

function buildJourneysArtifact(
  source: PlacesSource,
  locale: PlaceLocale,
): JourneyFeatureCollection {
  const sitesById = new Map(source.modernSites.map((site) => [site.id, site]));
  const placesBySlug = new Map(source.places.map((place) => [place.slug, place]));
  const erasById = new Map(source.journeyEras.map((era) => [era.id, era]));

  const features = [...source.journeys]
    .sort((left, right) => byString(left.id, right.id))
    .map((journey: Journey) => {
      const era = erasById.get(journey.eraId);
      if (!era) {
        throw new Error(`Journey "${journey.id}" references unknown era "${journey.eraId}"`);
      }

      const stops: JourneyStop[] = journey.stopSlugs.map((slug, order) => {
        const place = placesBySlug.get(slug);
        const identification = place ? primaryIdentification(place) : undefined;
        const site = identification ? sitesById.get(identification.modernSiteId) : undefined;
        if (!place || !site) {
          throw new Error(`Journey "${journey.id}" stop "${slug}" is not a mapped place`);
        }
        return {
          slug,
          name: place.name[locale] ?? place.name.en,
          order,
          coordinates: [site.coordinates[0], site.coordinates[1]],
        };
      });

      return {
        type: 'Feature' as const,
        id: journey.id,
        geometry: {
          type: 'LineString' as const,
          coordinates: stops.map((stop) => stop.coordinates),
        },
        properties: {
          id: journey.id,
          name: journey.name[locale],
          description: journey.description?.[locale],
          eraId: era.id,
          eraName: era.name[locale],
          eraOrder: era.order,
          order: journey.order,
          stops,
          referenceIds: journey.referenceIds,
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
    files[`place-details/${locale}.json`] = toJson(buildPlaceDetailsArtifact(source, locale));
    files[`modern-sites/${locale}.json`] = toJson(buildModernSitesArtifact(source, locale));
    files[`pending/${locale}.json`] = toJson(buildPendingArtifact(source, locale));
    files[`lines/${locale}.json`] = toJson(buildLineArtifact(source, locale));
    files[`books/${locale}.json`] = toJson(buildBooksArtifact(source, locale));
    files[`journeys/${locale}.json`] = toJson(buildJourneysArtifact(source, locale));
  }
  files['references.json'] = toJson(buildReferencesArtifact(source));
  files['facets.json'] = toJson(buildFacetsArtifact(source));

  const localizedDataset = (name: string) => {
    const locales = {} as Record<PlaceLocale, string>;
    for (const locale of PLACE_LOCALES) {
      locales[locale] = `/data/${name}/${locale}.json`;
    }
    return locales;
  };

  const mapped = source.places.filter(isMappedPlace).length;
  const lines = source.places.filter((place) => place.geometry !== undefined).length;
  const pending = source.places.filter(isPendingPlace).length;

  const manifest: PlacesManifest = {
    schemaVersion: SCHEMA_VERSION,
    version,
    defaultLocale: DEFAULT_PLACE_LOCALE,
    locales: [...PLACE_LOCALES],
    referenceNumbering: {
      source: 'osis',
      display: { vi: 'kpv', en: 'nabre' },
    },
    sources: [
      {
        dataset: 'openbible',
        license: OPENBIBLE_LICENSE,
        attribution: OPENBIBLE_ATTRIBUTION,
        url: openBibleLock.repository,
        commit: openBibleLock.commit,
        files: openBibleLock.files,
      },
      {
        dataset: 'openstreetmap',
        license: OSM_LICENSE,
        attribution: 'OpenStreetMap contributors',
        url: 'https://www.openstreetmap.org/copyright',
      },
    ],
    datasets: {
      places: {
        license: OPENBIBLE_LICENSE,
        attribution: OPENBIBLE_ATTRIBUTION,
        locales: localizedDataset('places'),
      },
      placeDetails: {
        license: OPENBIBLE_LICENSE,
        attribution: OPENBIBLE_ATTRIBUTION,
        locales: localizedDataset('place-details'),
      },
      modernSites: {
        license: OPENBIBLE_LICENSE,
        attribution: OPENBIBLE_ATTRIBUTION,
        locales: localizedDataset('modern-sites'),
      },
      pending: {
        license: OPENBIBLE_LICENSE,
        attribution: OPENBIBLE_ATTRIBUTION,
        locales: localizedDataset('pending'),
      },
      lines: {
        license: OPENBIBLE_LICENSE,
        attribution: OPENBIBLE_ATTRIBUTION,
        locales: localizedDataset('lines'),
      },
      books: {
        license: EDITORIAL_LICENSE,
        attribution: EDITORIAL_ATTRIBUTION,
        locales: localizedDataset('books'),
      },
      journeys: {
        license: EDITORIAL_LICENSE,
        attribution: EDITORIAL_ATTRIBUTION,
        locales: localizedDataset('journeys'),
      },
      references: {
        license: OPENBIBLE_LICENSE,
        attribution: OPENBIBLE_ATTRIBUTION,
        path: '/data/references.json',
      },
      facets: {
        license: OPENBIBLE_LICENSE,
        attribution: OPENBIBLE_ATTRIBUTION,
        path: '/data/facets.json',
      },
    },
    counts: {
      places: source.places.length,
      mapped,
      pending,
      lines,
      identifications: source.places.reduce(
        (total, place) => total + place.identifications.length,
        0,
      ),
      modernSites: source.modernSites.length,
      books: source.books.length,
      references: source.references.length,
      journeys: source.journeys.length,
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
    source: unknown;
    log?: (message: string) => void;
  },
): Promise<{
  outDir: string;
  version: string;
  modernSites: ModernSite[];
  places: PlaceRecord[];
  books: Book[];
  references: Reference[];
  journeys: Journey[];
}> {
  const { outDir = dataOutputDir(), source, log = console.log } = options;
  const validated: ValidatedPlacesSource = validateSource(source);
  const artifacts = buildPlaceArtifacts(validated);

  await mkdir(outDir, { recursive: true });
  for (const [relativePath, contents] of Object.entries(artifacts.files)) {
    const target = join(outDir, relativePath);
    await mkdir(dirname(target), { recursive: true });
    await writeAtomic(target, contents);
  }

  log(`Wrote ${summarizeSource(validated)} (version ${artifacts.version}) to ${outDir}`);
  return {
    outDir,
    version: artifacts.version,
    modernSites: validated.modernSites,
    places: validated.places,
    books: validated.books,
    references: validated.references,
    journeys: validated.journeys,
  };
}

if (import.meta.main) {
  await generatePlaceData({ source: await loadPlacesSource() });
}
