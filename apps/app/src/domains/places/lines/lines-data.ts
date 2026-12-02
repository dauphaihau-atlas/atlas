'use client';

import { useLocaleDataset, type DatasetState } from '../datasets';
import {
  isLineFeatureCollection,
  type PlaceLineFeatureCollection,
} from './lines-types';
import type { PlaceLocale } from '../places/places-types';

export function useLines(
  locale: PlaceLocale,
  enabled = true,
): DatasetState<PlaceLineFeatureCollection> {
  return useLocaleDataset('lines', isLineFeatureCollection, locale, enabled);
}
