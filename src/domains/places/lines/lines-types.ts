import type { PlaceTier } from '../places/places-types';

export type PlaceLineProperties = {
  slug: string;
  name: string;
  category: 'waterway';
  tier: PlaceTier;
};

export type PlaceLineFeature = {
  type: 'Feature';
  id: string;
  geometry: {
    type: 'LineString';
    coordinates: [number, number][];
  };
  properties: PlaceLineProperties;
};

export type PlaceLineFeatureCollection = {
  type: 'FeatureCollection';
  features: PlaceLineFeature[];
};

const PLACE_TIERS: readonly PlaceTier[] = [1, 2, 3];

function isCoordinatePair(value: unknown): value is [number, number] {
  return (
    Array.isArray(value)
    && value.length >= 2
    && typeof value[0] === 'number'
    && Number.isFinite(value[0])
    && typeof value[1] === 'number'
    && Number.isFinite(value[1])
  );
}

function isLineFeature(value: unknown): value is PlaceLineFeature {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const feature = value as {
    type?: unknown;
    id?: unknown;
    geometry?: unknown;
    properties?: unknown;
  };

  if (feature.type !== 'Feature' || typeof feature.id !== 'string') {
    return false;
  }

  if (typeof feature.geometry !== 'object' || feature.geometry === null) {
    return false;
  }

  const geometry = feature.geometry as {
    type?: unknown;
    coordinates?: unknown;
  };

  if (
    geometry.type !== 'LineString'
    || !Array.isArray(geometry.coordinates)
    || !geometry.coordinates.every(isCoordinatePair)
  ) {
    return false;
  }

  if (typeof feature.properties !== 'object' || feature.properties === null) {
    return false;
  }

  const {
    slug, name, category, tier,
  } = feature.properties as {
    slug?: unknown;
    name?: unknown;
    category?: unknown;
    tier?: unknown;
  };

  return (
    typeof slug === 'string'
    && typeof name === 'string'
    && category === 'waterway'
    && PLACE_TIERS.includes(tier as PlaceTier)
  );
}

export function isLineFeatureCollection(
  value: unknown,
): value is PlaceLineFeatureCollection {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const collection = value as { type?: unknown; features?: unknown };

  return (
    collection.type === 'FeatureCollection'
    && Array.isArray(collection.features)
    && collection.features.every(isLineFeature)
  );
}
