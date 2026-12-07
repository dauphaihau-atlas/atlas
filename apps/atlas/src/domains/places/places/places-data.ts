'use client';

import { useLocaleDataset, type DatasetState } from '../datasets';
import {
  isPlaceDetailMap,
  isPlaceFeatureCollection,
  type PlaceDetails,
  type PlaceFeatureCollection,
  type PlaceLocale,
} from './places-types';

export type PlacesState = DatasetState<PlaceFeatureCollection>;

export type PlaceDetailsState = DatasetState<PlaceDetails>;

export function usePlaces(locale: PlaceLocale): PlacesState {
  return useLocaleDataset('places', isPlaceFeatureCollection, locale);
}

export function usePlaceDetails(
  locale: PlaceLocale,
  enabled = true,
): PlaceDetailsState {
  return useLocaleDataset('placeDetails', isPlaceDetailMap, locale, enabled);
}
