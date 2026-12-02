import type {
  JourneyFeatureCollection,
  PlaceFeatureCollection,
  PlaceLineFeatureCollection,
} from '@/domains/places';

import type { JourneyStopCollection } from './types';

export const EMPTY_PLACES: PlaceFeatureCollection = {
  type: 'FeatureCollection',
  features: [],
};

export const EMPTY_LINES: PlaceLineFeatureCollection = {
  type: 'FeatureCollection',
  features: [],
};

export const EMPTY_ROUTE: JourneyFeatureCollection = {
  type: 'FeatureCollection',
  features: [],
};

export const EMPTY_STOPS: JourneyStopCollection = {
  type: 'FeatureCollection',
  features: [],
};
