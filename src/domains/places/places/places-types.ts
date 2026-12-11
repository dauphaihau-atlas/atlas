export type PlaceLocale = 'vi' | 'en';

export type PlaceCategory = 'city' | 'region' | 'landmark' | 'waterway';

export type PlaceType = string;

export const PLACE_TYPE_ORDER: readonly PlaceType[] = [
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
];

/** Display precedence for a place's types; mirrors the import adapter's list. */
export const PLACE_TYPE_PRECEDENCE: readonly PlaceType[] = [
  'settlement',
  'region',
  'district in settlement',
  'people group',
  'mountain range',
  'body of water',
  'river',
  'wadi',
  'spring',
  'well',
  'pool',
  'ford',
  'canal',
  'mountain',
  'mountain ridge',
  'mountain pass',
  'valley',
  'hill',
  'island',
  'natural area',
  'forest',
  'garden',
  'field',
  'promontory',
  'cliff',
  'rock',
  'tree',
  'gate',
  'road',
  'fortification',
  'structure',
  'hall',
  'room',
  'altar',
  'campsite',
  'mine',
  'stone heap',
  'special',
];

/** Types in precedence order, unknown tokens after the known ones. */
export function orderPlaceTypes(types: readonly PlaceType[]): PlaceType[] {
  return [...new Set(types)].sort((left, right) => {
    const leftRank = PLACE_TYPE_PRECEDENCE.indexOf(left);
    const rightRank = PLACE_TYPE_PRECEDENCE.indexOf(right);
    const leftIndex = leftRank === -1 ? PLACE_TYPE_PRECEDENCE.length : leftRank;
    const rightIndex = rightRank === -1 ? PLACE_TYPE_PRECEDENCE.length : rightRank;

    return leftIndex - rightIndex || left.localeCompare(right);
  });
}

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

/** Startup map/list/search fields; heavy detail is loaded per place. */
export type PlaceFeatureProperties = {
  slug: string;
  name: string;
  category: PlaceCategory;
  types: PlaceType[];
  primaryType: PlaceType;
  tier: PlaceTier;
  identification: PlaceIdentification;
  alternativeNames?: string[];
};

/** Lazily loaded detail fields for one place. */
export type PlaceDetail = {
  identifications: PlaceFeatureCandidate[];
  identificationCount: number;
  biblicalContext?: string;
  keyReferenceIds?: string[];
  externalIds?: PlaceExternalIds;
  source?: PlaceSource;
};

export type PlaceDetails = Record<string, PlaceDetail>;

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
    types,
    primaryType,
    tier,
    identification,
    alternativeNames,
  } = properties as {
    slug?: unknown;
    name?: unknown;
    category?: unknown;
    types?: unknown;
    primaryType?: unknown;
    tier?: unknown;
    identification?: unknown;
    alternativeNames?: unknown;
  };

  return (
    typeof slug === 'string'
    && typeof name === 'string'
    && PLACE_CATEGORIES.includes(category as PlaceCategory)
    && Array.isArray(types)
    && types.every((type) => typeof type === 'string')
    && typeof primaryType === 'string'
    && PLACE_TIERS.includes(tier as PlaceTier)
    && isPlaceIdentification(identification)
    && (
      alternativeNames === undefined
      || (
        Array.isArray(alternativeNames)
        && alternativeNames.every((alternativeName) => typeof alternativeName === 'string')
      )
    )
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

function isPlaceDetail(value: unknown): value is PlaceDetail {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const {
    identifications,
    identificationCount,
    biblicalContext,
    keyReferenceIds,
    externalIds,
    source,
  } = value as {
    identifications?: unknown;
    identificationCount?: unknown;
    biblicalContext?: unknown;
    keyReferenceIds?: unknown;
    externalIds?: unknown;
    source?: unknown;
  };

  return (
    Array.isArray(identifications)
    && identifications.length > 0
    && identifications.every(isPlaceFeatureCandidate)
    && typeof identificationCount === 'number'
    && Number.isInteger(identificationCount)
    && identificationCount === identifications.length
    && (biblicalContext === undefined || typeof biblicalContext === 'string')
    && (
      keyReferenceIds === undefined
      || (
        Array.isArray(keyReferenceIds)
        && keyReferenceIds.every((referenceId) => typeof referenceId === 'string')
      )
    )
    && (externalIds === undefined || isPlaceExternalIds(externalIds))
    && (source === undefined || isPlaceSource(source))
  );
}

function isPlaceExternalIds(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const {
    openbible, wikidata, pleiades,
  } = value as {
    openbible?: unknown;
    wikidata?: unknown;
    pleiades?: unknown;
  };

  return [openbible, wikidata, pleiades].every(
    (externalId) => externalId === undefined || typeof externalId === 'string',
  );
}

export function isPlaceDetailMap(value: unknown): value is PlaceDetails {
  return typeof value === 'object'
    && value !== null
    && !Array.isArray(value)
    && Object.values(value).every(isPlaceDetail);
}
