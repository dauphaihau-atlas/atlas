export type PlaceLocale = 'vi' | 'en';

export type PlaceCategory = 'city' | 'region' | 'landmark' | 'waterway';

export type PlaceIdentificationStatus = 'identified' | 'proposed' | 'pending';

export type PlaceConfidence = 'high' | 'medium' | 'low' | 'uncertain';

export type PlaceTier = 1 | 2 | 3;

export type PlaceSource = {
  dataset: 'openbible' | 'editorial';
  datasetRecordId?: string;
  license: string;
  url?: string;
};

export type PlaceExternalIds = {
  openbible?: string;
  wikidata?: string;
  pleiades?: string;
};

export type PlaceIdentificationScore = {
  timeTotal?: number;
  voteTotal?: number;
  voteAverage?: number;
  bestPathScore?: number;
};

export type PlaceIdentification = {
  id: string;
  modernSiteId: string;
  status: PlaceIdentificationStatus;
  confidence: PlaceConfidence;
  score?: PlaceIdentificationScore;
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
  alternativeNames?: string[];
  biblicalContext?: string;
  keyReferenceIds?: string[];
  externalIds?: PlaceExternalIds;
  source?: PlaceSource;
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

const PLACE_CATEGORIES: readonly PlaceCategory[] = ['city', 'region', 'landmark', 'waterway'];

const PLACE_SOURCE_DATASETS = ['openbible', 'editorial'] as const;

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

function isPlaceSource(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const {
    dataset, datasetRecordId, license, url,
  } = value as {
    dataset?: unknown;
    datasetRecordId?: unknown;
    license?: unknown;
    url?: unknown;
  };

  return (
    typeof dataset === 'string'
    && PLACE_SOURCE_DATASETS.includes(dataset as (typeof PLACE_SOURCE_DATASETS)[number])
    && typeof license === 'string'
    && (datasetRecordId === undefined || typeof datasetRecordId === 'string')
    && (url === undefined || typeof url === 'string')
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
    slug,
    name,
    category,
    tier,
    identification,
    identifications,
    identificationCount,
    alternativeNames,
    biblicalContext,
    keyReferenceIds,
    source,
  } = properties as {
    slug?: unknown;
    name?: unknown;
    category?: unknown;
    tier?: unknown;
    identification?: unknown;
    identifications?: unknown;
    identificationCount?: unknown;
    alternativeNames?: unknown;
    biblicalContext?: unknown;
    keyReferenceIds?: unknown;
    source?: unknown;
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
    || (
      alternativeNames !== undefined
      && (
        !Array.isArray(alternativeNames)
        || !alternativeNames.every((alternativeName) => typeof alternativeName === 'string')
      )
    )
    || (biblicalContext !== undefined && typeof biblicalContext !== 'string')
    || (
      keyReferenceIds !== undefined
      && (
        !Array.isArray(keyReferenceIds)
        || !keyReferenceIds.every((referenceId) => typeof referenceId === 'string')
      )
    )
    || (source !== undefined && !isPlaceSource(source))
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
