export type JourneyStop = {
  slug: string;
  name: string;
  order: number;
  coordinates: [number, number];
};

export type JourneyFeatureProperties = {
  id: string;
  name: string;
  description?: string;
  eraId: string;
  eraName: string;
  eraOrder: number;
  order: number;
  stops: JourneyStop[];
  referenceIds: string[];
};

export type JourneyFeature = {
  type: 'Feature';
  id: string;
  geometry: {
    type: 'LineString';
    coordinates: [number, number][];
  };
  properties: JourneyFeatureProperties;
};

export type JourneyFeatureCollection = {
  type: 'FeatureCollection';
  features: JourneyFeature[];
};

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

function isJourneyStop(value: unknown): value is JourneyStop {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const {
    slug, name, order, coordinates,
  } = value as {
    slug?: unknown;
    name?: unknown;
    order?: unknown;
    coordinates?: unknown;
  };

  return (
    typeof slug === 'string'
    && typeof name === 'string'
    && typeof order === 'number'
    && Number.isInteger(order)
    && isCoordinatePair(coordinates)
  );
}

function isJourneyFeature(value: unknown): value is JourneyFeature {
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
    id, name, description, eraId, eraName, eraOrder, order, stops, referenceIds,
  } = feature.properties as {
    id?: unknown;
    name?: unknown;
    description?: unknown;
    eraId?: unknown;
    eraName?: unknown;
    eraOrder?: unknown;
    order?: unknown;
    stops?: unknown;
    referenceIds?: unknown;
  };

  return (
    typeof id === 'string'
    && typeof name === 'string'
    && (description === undefined || typeof description === 'string')
    && typeof eraId === 'string'
    && typeof eraName === 'string'
    && typeof eraOrder === 'number'
    && Number.isInteger(eraOrder)
    && typeof order === 'number'
    && Number.isInteger(order)
    && Array.isArray(stops)
    && stops.every(isJourneyStop)
    && Array.isArray(referenceIds)
    && referenceIds.every((referenceId) => typeof referenceId === 'string')
  );
}

export function isJourneyFeatureCollection(
  value: unknown,
): value is JourneyFeatureCollection {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const collection = value as { type?: unknown; features?: unknown };

  return (
    collection.type === 'FeatureCollection'
    && Array.isArray(collection.features)
    && collection.features.every(isJourneyFeature)
  );
}
