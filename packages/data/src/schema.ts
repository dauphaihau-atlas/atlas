import { z } from 'zod';

/** Categories a catalogued place can belong to. */
export const PLACE_CATEGORIES = ['city', 'region', 'landmark'] as const;
export type PlaceCategory = (typeof PLACE_CATEGORIES)[number];

/** How certain the identification of a modern site is. */
export const IDENTIFICATION_CONFIDENCES = ['high', 'medium', 'low', 'uncertain'] as const;
export type IdentificationConfidence = (typeof IDENTIFICATION_CONFIDENCES)[number];

/** Editorial confidence in an identification, independent of its status. */
export const IDENTIFICATION_STATUSES = ['identified', 'proposed', 'pending'] as const;
export type IdentificationStatus = (typeof IDENTIFICATION_STATUSES)[number];

/** How a modern site's coordinates were obtained. */
export const MODERN_SITE_COORD_SOURCES = ['manual', 'osm', 'wikidata'] as const;
export type ModernSiteCoordSource = (typeof MODERN_SITE_COORD_SOURCES)[number];

/** Editorial display priority, not a claim about historical importance. */
export const PLACE_TIERS = [1, 2, 3] as const;
export type PlaceTier = (typeof PLACE_TIERS)[number];

/** Locales the place catalog is translated into. */
export const PLACE_LOCALES = ['vi', 'en'] as const;
export type PlaceLocale = (typeof PLACE_LOCALES)[number];

/** Locale served when a request asks for one the catalog does not have. */
export const DEFAULT_PLACE_LOCALE: PlaceLocale = 'en';

/** Localized display names for a place. */
export interface PlaceLocalizedNames {
  readonly vi: string;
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

/** A modern site: the actual point on the ground that identifications target. */
export const modernSiteSchema = z.object({
  id: idSchema,
  coordinates: coordinatesSchema,
  precisionMeters: z.number().finite().positive().optional(),
  coordSource: z.enum(MODERN_SITE_COORD_SOURCES).optional(),
});

export type ModernSite = z.infer<typeof modernSiteSchema>;

/** A link between a place and a modern site. */
export const identificationSchema = z.object({
  id: idSchema,
  modernSiteId: idSchema,
  status: z.enum(IDENTIFICATION_STATUSES),
  confidence: z.enum(IDENTIFICATION_CONFIDENCES),
  primary: z.boolean().optional(),
});

export type Identification = z.infer<typeof identificationSchema>;

const externalId = z.string().trim().min(1, 'external id must not be empty');

/** Editorial place record as authored in `src/sources/places.ts`. */
export const placeRecordSchema = z.object({
  slug: idSchema,
  name: z.object({ vi: nonEmptyName, en: nonEmptyName }),
  category: z.enum(PLACE_CATEGORIES),
  tier: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  identifications: z.array(identificationSchema),
  externalIds: z
    .object({
      openbible: externalId.optional(),
      wikidata: externalId.optional(),
      pleiades: externalId.optional(),
    })
    .optional(),
});

export type PlaceRecord = z.infer<typeof placeRecordSchema>;

/** The locale-independent editorial source. */
export const placesSourceSchema = z.object({
  modernSites: z.array(modernSiteSchema),
  places: z.array(placeRecordSchema),
});

export type PlacesSource = z.infer<typeof placesSourceSchema>;

/** GeoJSON feature properties exposed by the public contract. */
export interface PlaceFeatureIdentification {
  id: string;
  modernSiteId: string;
  status: IdentificationStatus;
  confidence: IdentificationConfidence;
}

export interface PlaceFeatureProperties {
  slug: string;
  name: string;
  category: PlaceCategory;
  tier: PlaceTier;
  identification: PlaceFeatureIdentification;
  identificationCount: number;
}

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

/** Dataset entry in `manifest.json`. */
export interface ManifestDataset {
  license: string;
  attribution: string;
  locales: Record<PlaceLocale, string>;
}

/** Counts of the whole catalog, including places that are not on the map. */
export interface PlacesManifestCounts {
  places: number;
  mapped: number;
  pending: number;
  identifications: number;
  modernSites: number;
}

/** `manifest.json` shape consumed by the static site. */
export interface PlacesManifest {
  schemaVersion: 2;
  version: string;
  defaultLocale: PlaceLocale;
  locales: PlaceLocale[];
  datasets: { places: ManifestDataset };
  counts: PlacesManifestCounts;
}
