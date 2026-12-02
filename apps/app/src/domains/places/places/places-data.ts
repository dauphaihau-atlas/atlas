'use client';

import { useLocaleDataset, type DatasetState } from '../datasets';
import {
  isPlaceFeatureCollection,
  type PlaceFeatureCollection,
  type PlaceLocale,
} from './places-types';

export type PlacesState = DatasetState<PlaceFeatureCollection>;

export function usePlaces(locale: PlaceLocale): PlacesState {
  return useLocaleDataset('places', isPlaceFeatureCollection, locale);
}
