export type PlaceLocale = 'vi' | 'en';

export type PlaceCategory = 'city' | 'region' | 'landmark';

export type PlaceIdentificationStatus = 'identified' | 'proposed' | 'pending';

export type PlaceConfidence = 'high' | 'medium' | 'low' | 'uncertain';

export type PlaceTier = 1 | 2 | 3;

export type PlaceIdentification = {
  id: string;
  modernSiteId: string;
  status: PlaceIdentificationStatus;
  confidence: PlaceConfidence;
};

export type PlaceFeatureCandidate = PlaceIdentification & {
  primary: boolean;
};

export type PlaceFeatureProperties = {
  slug: string;
  name: string;
  category: PlaceCategory;
  tier: PlaceTier;
  identification: PlaceIdentification;
  identifications: PlaceFeatureCandidate[];
  identificationCount: number;
};

export type PlaceFeature = {
  type: 'Feature';
  id: string;
  geometry: {
    type: 'Point';
    coordinates: number[];
  };
  properties: PlaceFeatureProperties;
};

export type PlaceFeatureCollection = {
  type: 'FeatureCollection';
  features: PlaceFeature[];
};

const PLACE_CATEGORIES: readonly PlaceCategory[] = ['city', 'region', 'landmark'];

const PLACE_IDENTIFICATION_STATUSES: readonly PlaceIdentificationStatus[] = [
  'identified',
  'proposed',
  'pending',
];

const PLACE_CONFIDENCES: readonly PlaceConfidence[] = ['high', 'medium', 'low', 'uncertain'];

const PLACE_TIERS: readonly PlaceTier[] = [1, 2, 3];

type UnknownFeature = {
  type?: unknown;
  id?: unknown;
  geometry?: unknown;
  properties?: unknown;
};

function isPlaceIdentification(value: unknown): value is PlaceIdentification {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const {
    id, modernSiteId, status, confidence,
  } = value as {
    id?: unknown;
    modernSiteId?: unknown;
    status?: unknown;
    confidence?: unknown;
  };

  return (
    typeof id === 'string'
    && typeof modernSiteId === 'string'
    && PLACE_IDENTIFICATION_STATUSES.includes(status as PlaceIdentificationStatus)
    && PLACE_CONFIDENCES.includes(confidence as PlaceConfidence)
  );
}

function isPlaceFeatureCandidate(value: unknown): value is PlaceFeatureCandidate {
  return (
    isPlaceIdentification(value)
    && typeof (value as { primary?: unknown }).primary === 'boolean'
  );
}

function isPlaceFeature(value: unknown): value is PlaceFeature {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const feature = value as UnknownFeature;

  if (feature.type !== 'Feature' || typeof feature.id !== 'string') {
    return false;
  }

  const geometry = feature.geometry;

  if (typeof geometry !== 'object' || geometry === null) {
    return false;
  }

  const { type: geometryType, coordinates } = geometry as {
    type?: unknown;
    coordinates?: unknown;
  };

  if (
    geometryType !== 'Point'
    || !Array.isArray(coordinates)
    || coordinates.length < 2
    || !coordinates.every(
      (coordinate) => typeof coordinate === 'number' && Number.isFinite(coordinate),
    )
  ) {
    return false;
  }

  const properties = feature.properties;

  if (typeof properties !== 'object' || properties === null) {
    return false;
  }

  const {
    slug, name, category, tier, identification, identifications, identificationCount,
  } = properties as {
    slug?: unknown;
    name?: unknown;
    category?: unknown;
    tier?: unknown;
    identification?: unknown;
    identifications?: unknown;
    identificationCount?: unknown;
  };

  if (
    typeof slug !== 'string'
    || typeof name !== 'string'
    || !PLACE_CATEGORIES.includes(category as PlaceCategory)
    || !PLACE_TIERS.includes(tier as PlaceTier)
    || !isPlaceIdentification(identification)
    || !Array.isArray(identifications)
    || identifications.length < 1
    || !identifications.every(isPlaceFeatureCandidate)
    || typeof identificationCount !== 'number'
    || !Number.isInteger(identificationCount)
    || identificationCount < 1
    || identificationCount !== identifications.length
  ) {
    return false;
  }

  const primaries = identifications.filter((candidate) => candidate.primary);

  return primaries.length === 1 && primaries[0]!.id === identification.id;
}

export function isPlaceFeatureCollection(value: unknown): value is PlaceFeatureCollection {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const collection = value as { type?: unknown; features?: unknown };

  return (
    collection.type === 'FeatureCollection'
    && Array.isArray(collection.features)
    && collection.features.every(isPlaceFeature)
  );
}
