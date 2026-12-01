export type PlaceLocale = 'vi' | 'en';

export type PlaceCategory = 'city' | 'region' | 'landmark';

export type PlaceConfidence = 'high' | 'medium' | 'uncertain';

export type PlaceFeatureProperties = {
  slug: string;
  name: string;
  category: PlaceCategory;
  confidence: PlaceConfidence;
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

const PLACE_CONFIDENCES: readonly PlaceConfidence[] = ['high', 'medium', 'uncertain'];

type UnknownFeature = {
  type?: unknown;
  id?: unknown;
  geometry?: unknown;
  properties?: unknown;
};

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
    slug, name, category, confidence, 
  } = properties as {
    slug?: unknown;
    name?: unknown;
    category?: unknown;
    confidence?: unknown;
  };

  return (
    typeof slug === 'string'
    && typeof name === 'string'
    && PLACE_CATEGORIES.includes(category as PlaceCategory)
    && PLACE_CONFIDENCES.includes(confidence as PlaceConfidence)
  );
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
