import { z } from 'zod';

/** Categories a catalogued place can belong to. */
export const PLACE_CATEGORIES = ['city', 'region', 'landmark', 'waterway'] as const;
export type PlaceCategory = (typeof PLACE_CATEGORIES)[number];

/** Raw OpenBible type tokens a place can carry, alphabetical. */
export const PLACE_TYPES = [
  'altar',
  'body of water',
  'campsite',
  'canal',
  'cliff',
  'district in settlement',
  'field',
  'ford',
  'forest',
  'fortification',
  'garden',
  'gate',
  'hall',
  'hill',
  'island',
  'mine',
  'mountain',
  'mountain pass',
  'mountain range',
  'mountain ridge',
  'natural area',
  'people group',
  'pool',
  'promontory',
  'region',
  'river',
  'road',
  'rock',
  'room',
  'settlement',
  'special',
  'spring',
  'stone heap',
  'structure',
  'tree',
  'valley',
  'wadi',
  'well',
] as const;

/** How certain the identification of a modern site is. */
export const IDENTIFICATION_CONFIDENCES = ['high', 'medium', 'low', 'uncertain'] as const;
export type IdentificationConfidence = (typeof IDENTIFICATION_CONFIDENCES)[number];

/** Editorial confidence in an identification, independent of its status. */
export const IDENTIFICATION_STATUSES = ['identified', 'proposed', 'pending'] as const;
export type IdentificationStatus = (typeof IDENTIFICATION_STATUSES)[number];

/** How a modern site's coordinates were obtained. */
export const MODERN_SITE_COORD_SOURCES = ['manual', 'osm', 'wikidata', 'dataset'] as const;
export type ModernSiteCoordSource = (typeof MODERN_SITE_COORD_SOURCES)[number];

/** Licenses that can apply to an imported dataset record. */
export const DATASET_LICENSES = ['CC-BY-4.0', 'ODbL-1.0', 'proprietary'] as const;
export type DatasetLicense = (typeof DATASET_LICENSES)[number];

/** Editorial display priority, not a claim about historical importance. */
export const PLACE_TIERS = [1, 2, 3] as const;
export type PlaceTier = (typeof PLACE_TIERS)[number];

/** Locales the place catalog is translated into. */
export const PLACE_LOCALES = ['vi', 'en'] as const;
export type PlaceLocale = (typeof PLACE_LOCALES)[number];

/** Locale served when a request asks for one the catalog does not have. */
export const DEFAULT_PLACE_LOCALE: PlaceLocale = 'en';

/** Localized display names for a place; Vietnamese falls back to English when absent. */
export interface PlaceLocalizedNames {
  readonly vi?: string;
  readonly en: string;
}

const nonEmptyName = z.string().trim().min(1, 'name must not be empty');

const idSchema = z
  .string()
  .regex(/^[a-z0-9-]+$/, 'id must contain only lowercase letters, digits and hyphens');

const coordinatesSchema = z.tuple([
  z.number().finite().min(-180, 'longitude must be >= -180').max(180, 'longitude must be <= 180'),
  z.number().finite().min(-90, 'latitude must be >= -90').max(90, 'latitude must be <= 90'),
]);

const nameSchema = z.object({ vi: nonEmptyName, en: nonEmptyName });
const placeNameSchema = z.object({ vi: nonEmptyName.optional(), en: nonEmptyName });

const externalId = z.string().trim().min(1, 'external id must not be empty');

export const placeSourceSchema = z.object({
  dataset: z.enum(['openbible', 'editorial']),
  datasetRecordId: externalId.optional(),
  license: z.enum(DATASET_LICENSES),
  url: z.string().url().optional(),
});

export type PlaceSource = z.infer<typeof placeSourceSchema>;

export const identificationScoreSchema = z.object({
  timeTotal: z.number().finite().optional(),
  voteTotal: z.number().finite().optional(),
  voteAverage: z.number().finite().optional(),
  bestPathScore: z.number().finite().optional(),
});

export type IdentificationScore = z.infer<typeof identificationScoreSchema>;

/** Photo of a modern site, with the attribution required by its license. */
export const modernSiteImageSchema = z.object({
  url: z.string().url(),
  credit: z.string().trim().min(1, 'image credit must not be empty'),
  creditUrl: z.string().url().optional(),
  description: z.string().optional(),
  placeholder: z.string().optional(),
});

export type ModernSiteImage = z.infer<typeof modernSiteImageSchema>;

/** A modern site: the actual point on the ground that identifications target. */
export const modernSiteSchema = z.object({
  id: idSchema,
  name: placeNameSchema,
  coordinates: coordinatesSchema,
  precisionMeters: z.number().finite().positive().optional(),
  coordSource: z.enum(MODERN_SITE_COORD_SOURCES).optional(),
  image: modernSiteImageSchema.optional(),
  source: placeSourceSchema.optional(),
});

export type ModernSite = z.infer<typeof modernSiteSchema>;

/** A link between a place and a modern site. */
export const identificationSchema = z.object({
  id: idSchema,
  modernSiteId: idSchema,
  status: z.enum(IDENTIFICATION_STATUSES),
  confidence: z.enum(IDENTIFICATION_CONFIDENCES),
  primary: z.boolean().optional(),
  score: identificationScoreSchema.optional(),
  source: placeSourceSchema.optional(),
});

export type Identification = z.infer<typeof identificationSchema>;

/** Non-point place geometry, `[longitude, latitude]` pairs. */
export const placeGeometrySchema = z.object({
  type: z.literal('LineString'),
  coordinates: z.array(coordinatesSchema).min(2, 'a line needs at least two coordinates'),
});

export type PlaceGeometry = z.infer<typeof placeGeometrySchema>;

/** Editorial place record, either authored or adapted from an imported dataset. */
/** Authored Biblical context, localized for each supported place locale. */
export const placeContextSchema = z.object({
  vi: nonEmptyName,
  en: nonEmptyName,
});

export type PlaceContext = z.infer<typeof placeContextSchema>;

export const placeRecordSchema = z.object({
  slug: idSchema,
  name: placeNameSchema,
  alternativeNames: z.array(nonEmptyName).optional(),
  biblicalContext: placeContextSchema.optional(),
  keyReferenceIds: z.array(idSchema).optional(),
  category: z.enum(PLACE_CATEGORIES),
  types: z.array(z.string().trim().min(1)).min(1),
  primaryType: z.string().trim().min(1),
  tier: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  geometry: placeGeometrySchema.optional(),
  identifications: z.array(identificationSchema),
  externalIds: z
    .object({
      openbible: externalId.optional(),
      wikidata: externalId.optional(),
      pleiades: externalId.optional(),
    })
    .optional(),
  source: placeSourceSchema.optional(),
});

export type PlaceRecord = z.infer<typeof placeRecordSchema>;

/** A book of the fixed Catholic canon, in NABRE-style order. */
export const bookSchema = z.object({
  id: idSchema,
  name: nameSchema,
  abbreviation: nameSchema,
  order: z.number().int().min(1).max(73),
  testament: z.enum(['old', 'new']),
  deuterocanonical: z.boolean(),
});

export type Book = z.infer<typeof bookSchema>;

export const sourceReferenceSchema = z.object({
  scheme: z.literal('osis'),
  book: z.string().trim().min(1),
  chapter: z.number().int().min(1),
  verse: z.number().int().min(1),
  verseEnd: z.number().int().min(1).optional(),
});

export type SourceReference = z.infer<typeof sourceReferenceSchema>;

export const editionReferenceSchema = z.object({
  bookId: idSchema,
  chapter: z.number().int().min(1),
  verseStart: z.number().int().min(1),
  verseEnd: z.number().int().min(1).optional(),
});

export type EditionReference = z.infer<typeof editionReferenceSchema>;

/**
 * A structured Bible reference. `chapter`/`verseStart` hold the display
 * edition (NABRE by default); `sourceRef` keeps the dataset's canonical OSIS
 * identity and `editionRefs` keeps the per-edition numbering.
 */
export const referenceSchema = z
  .object({
    id: idSchema,
    bookId: idSchema,
    chapter: z.number().int().min(1),
    verseStart: z.number().int().min(1),
    verseEnd: z.number().int().min(1).optional(),
    placeSlugs: z.array(idSchema).min(1, 'a reference needs at least one place'),
    journeyIds: z.array(idSchema).optional(),
    sourceRef: sourceReferenceSchema.optional(),
    editionRefs: z.record(z.string(), editionReferenceSchema).optional(),
    source: placeSourceSchema.optional(),
  })
  .refine(
    (reference) =>
      reference.verseEnd === undefined || reference.verseEnd >= reference.verseStart,
    { message: 'verseEnd must not precede verseStart', path: ['verseEnd'] },
  );

export type Reference = z.infer<typeof referenceSchema>;

/** An editorial era grouping journeys in display order. */
export const journeyEraSchema = z.object({
  id: idSchema,
  name: nameSchema,
  order: z.number().int().min(1),
});

export type JourneyEra = z.infer<typeof journeyEraSchema>;

/** An ordered itinerary between mapped places. */
export const journeySchema = z.object({
  id: idSchema,
  name: nameSchema,
  description: nameSchema.optional(),
  eraId: idSchema,
  order: z.number().int().min(1),
  stopSlugs: z.array(idSchema).min(2, 'a journey needs at least two stops'),
  referenceIds: z.array(idSchema),
});

export type Journey = z.infer<typeof journeySchema>;

/** The locale-independent editorial source. */
export const placesSourceSchema = z.object({
  modernSites: z.array(modernSiteSchema),
  places: z.array(placeRecordSchema),
  books: z.array(bookSchema).default([]),
  references: z.array(referenceSchema).default([]),
  journeyEras: z.array(journeyEraSchema).default([]),
  journeys: z.array(journeySchema).default([]),
});

export type PlacesSource = z.infer<typeof placesSourceSchema>;

/** GeoJSON feature properties exposed by the public contract. */
export interface PlaceFeatureIdentification {
  id: string;
  modernSiteId: string;
  status: IdentificationStatus;
  confidence: IdentificationConfidence;
  score?: IdentificationScore;
}

export interface PlaceFeatureCandidate extends PlaceFeatureIdentification {
  primary: boolean;
}

export interface PlaceExternalIds {
  openbible?: string;
  wikidata?: string;
  pleiades?: string;
}

/** Startup map/list/search fields; heavy detail lives in `place-details`. */
export interface PlaceFeatureProperties {
  slug: string;
  name: string;
  alternativeNames: string[];
  category: PlaceCategory;
  types: string[];
  primaryType: string;
  tier: PlaceTier;
  identification: PlaceFeatureIdentification;
}

/** Lazily loaded per-place detail fields. */
export interface PlaceDetailProperties {
  identifications: PlaceFeatureCandidate[];
  identificationCount: number;
  biblicalContext?: string;
  keyReferenceIds?: string[];
  externalIds?: PlaceExternalIds;
  source?: PlaceSource;
}

export type PlaceDetailRecord = PlaceDetailProperties;

export type PlaceDetailsRecord = Record<string, PlaceDetailRecord>;

/** Precomputed filter facets and reference count per place slug. */
export interface PlaceFacetRecord {
  bookIds: string[];
  testaments: Book['testament'][];
  referenceCount: number;
}

export type PlaceFacetsRecord = Record<string, PlaceFacetRecord>;

/** GeoJSON Point geometry, `[longitude, latitude]`. */
export interface PlacePointGeometry {
  type: 'Point';
  coordinates: [number, number];
}

/** A single place as a GeoJSON Feature. */
export interface PlaceFeature {
  type: 'Feature';
  id: string;
  geometry: PlacePointGeometry;
  properties: PlaceFeatureProperties;
}

/** The place catalog as a GeoJSON FeatureCollection. */
export interface PlaceFeatureCollection {
  type: 'FeatureCollection';
  features: PlaceFeature[];
}

/** A pending place: catalogued but not yet locatable on the map. */
export interface PendingPlaceProperties {
  slug: string;
  name: string;
  category: PlaceCategory;
  types: string[];
  primaryType: string;
  tier: PlaceTier;
}

export type PendingPlaceRecord = PendingPlaceProperties;

/** A line feature for a geometry place. */
export interface PlaceLineFeatureProperties {
  slug: string;
  name: string;
  category: PlaceCategory;
  tier: PlaceTier;
}

export interface PlaceLineGeometry {
  type: 'LineString';
  coordinates: [number, number][];
}

export interface PlaceLineFeature {
  type: 'Feature';
  id: string;
  geometry: PlaceLineGeometry;
  properties: PlaceLineFeatureProperties;
}

export interface PlaceLineFeatureCollection {
  type: 'FeatureCollection';
  features: PlaceLineFeature[];
}

/** A localized modern site: the ground point an identification resolves to. */
export interface LocalizedModernSite {
  id: string;
  name: string;
  precisionMeters?: number;
  coordSource?: ModernSiteCoordSource;
  image?: ModernSiteImage;
  source?: PlaceSource;
}

/** A localized canonical book. */
export interface LocalizedBook {
  id: string;
  name: string;
  abbreviation: string;
  order: number;
  testament: Book['testament'];
  deuterocanonical: boolean;
}

/** A localized journey stop carrying its primary site coordinates. */
export interface JourneyStop {
  slug: string;
  name: string;
  order: number;
  coordinates: [number, number];
}

export interface JourneyFeatureProperties {
  id: string;
  name: string;
  description?: string;
  eraId: string;
  eraName: string;
  eraOrder: number;
  order: number;
  stops: JourneyStop[];
  referenceIds: string[];
}

export interface JourneyFeature {
  type: 'Feature';
  id: string;
  geometry: PlaceLineGeometry;
  properties: JourneyFeatureProperties;
}

export interface JourneyFeatureCollection {
  type: 'FeatureCollection';
  features: JourneyFeature[];
}

/** A localized maintenance dataset entry in `manifest.json`. */
export interface ManifestDataset {
  license: string;
  attribution: string;
  locales: Record<PlaceLocale, string>;
}

/** A locale-independent dataset entry in `manifest.json`. */
export interface ManifestSharedDataset {
  license: string;
  attribution: string;
  path: string;
}

/** A pinned source snapshot named in `manifest.json`. */
export interface ManifestSource {
  dataset: string;
  license: string;
  attribution: string;
  url: string;
  commit?: string;
  files?: Record<string, string>;
}

/** Counts of the whole catalog, including places that are not on the map. */
export interface PlacesManifestCounts {
  places: number;
  mapped: number;
  pending: number;
  lines: number;
  identifications: number;
  modernSites: number;
  books: number;
  references: number;
  journeys: number;
}

/** `manifest.json` shape consumed by the static site. */
export interface PlacesManifest {
  schemaVersion: 9;
  version: string;
  defaultLocale: PlaceLocale;
  locales: PlaceLocale[];
  referenceNumbering: {
    source: 'osis';
    display: Record<PlaceLocale, 'nabre' | 'kpv'>;
  };
  sources: ManifestSource[];
  datasets: {
    places: ManifestDataset;
    placeDetails: ManifestDataset;
    modernSites: ManifestDataset;
    pending: ManifestDataset;
    lines: ManifestDataset;
    books: ManifestDataset;
    journeys: ManifestDataset;
    references: ManifestSharedDataset;
    facets: ManifestSharedDataset;
  };
  counts: PlacesManifestCounts;
}
