import { z } from 'zod';

/** Categories a catalogued place can belong to. */
export const PLACE_CATEGORIES = ['city', 'region', 'landmark'] as const;
export type PlaceCategory = (typeof PLACE_CATEGORIES)[number];

/** How certain we are that the point marks the biblical site. */
export const PLACE_CONFIDENCES = ['high', 'medium', 'low', 'uncertain'] as const;
export type PlaceConfidence = (typeof PLACE_CONFIDENCES)[number];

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

const coordinatesSchema = z.tuple([
  z.number().finite().min(-180, 'longitude must be >= -180').max(180, 'longitude must be <= 180'),
  z.number().finite().min(-90, 'latitude must be >= -90').max(90, 'latitude must be <= 90'),
]);

/** Editorial place record as authored in `src/sources/places.ts`. */
export const placeRecordSchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, 'slug must contain only lowercase letters, digits and hyphens'),
  name: z.object({ vi: nonEmptyName, en: nonEmptyName }),
  category: z.enum(PLACE_CATEGORIES),
  confidence: z.enum(PLACE_CONFIDENCES),
  tier: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  coordinates: coordinatesSchema,
});

export type PlaceRecord = z.infer<typeof placeRecordSchema>;

/** GeoJSON feature properties exposed by the public contract. */
export interface PlaceFeatureProperties {
  slug: string;
  name: string;
  category: PlaceCategory;
  confidence: PlaceConfidence;
  tier: PlaceTier;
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

/** `manifest.json` shape consumed by the static site. */
export interface PlacesManifest {
  schemaVersion: 1;
  version: string;
  defaultLocale: PlaceLocale;
  locales: PlaceLocale[];
  datasets: { places: ManifestDataset };
}
