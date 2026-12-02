'use client';

import { useLocaleDataset, type DatasetState } from '../datasets';
import {
  isJourneyFeatureCollection,
  type JourneyFeatureCollection,
} from './journeys-types';
import type { PlaceLocale } from '../places/places-types';

export function useJourneys(
  locale: PlaceLocale,
  enabled = true,
): DatasetState<JourneyFeatureCollection> {
  return useLocaleDataset(
    'journeys',
    isJourneyFeatureCollection,
    locale,
    enabled,
  );
}
