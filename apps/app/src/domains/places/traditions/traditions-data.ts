'use client';

import { useLocaleDataset, type DatasetState } from '../datasets';
import type { PlaceLocale } from '../places/places-types';
import { isTraditionList, type Tradition } from './traditions-types';

export function useTraditions(
  locale: PlaceLocale,
  enabled = true,
): DatasetState<Tradition[]> {
  return useLocaleDataset('traditions', isTraditionList, locale, enabled);
}
