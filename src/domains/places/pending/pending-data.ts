'use client';

import { useLocaleDataset, type DatasetState } from '../datasets';
import { isPendingPlaceList, type PendingPlace } from './pending-types';
import type { PlaceLocale } from '../places/places-types';

export function usePendingPlaces(
  locale: PlaceLocale,
  enabled = true,
): DatasetState<PendingPlace[]> {
  return useLocaleDataset('pending', isPendingPlaceList, locale, enabled);
}
