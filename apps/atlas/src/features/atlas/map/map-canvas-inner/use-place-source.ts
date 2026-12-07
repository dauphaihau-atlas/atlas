import type { GeoJSONSource, Map as MapLibreMap } from 'maplibre-gl';
import { useEffect, type RefObject } from 'react';

import type { PlaceFeatureCollection } from '@/domains/places';

import { PLACES_SOURCE_ID } from '../map-config';
import { toMapPlaces } from './layers';

export type AppliedPlaces = {
  places: PlaceFeatureCollection | undefined;
  activePointSlugs: readonly string[] | null;
};

/** Keep the clustered places source in sync with the filtered collection. */
export function usePlaceSource({
  mapRef,
  isMapLoaded,
  places,
  activePointSlugs,
  clusterIndexVersionRef,
  appliedPlacesRef,
}: {
  mapRef: RefObject<MapLibreMap | null>;
  isMapLoaded: boolean;
  places: PlaceFeatureCollection | undefined;
  activePointSlugs: readonly string[] | null;
  clusterIndexVersionRef: RefObject<number>;
  appliedPlacesRef: RefObject<AppliedPlaces | null>;
}) {
  useEffect(() => {
    if (!isMapLoaded) {
      return;
    }

    const applied = appliedPlacesRef.current;

    if (
      applied
      && applied.places === places
      && applied.activePointSlugs === activePointSlugs
    ) {
      return;
    }

    const source = mapRef.current?.getSource<GeoJSONSource>(PLACES_SOURCE_ID);

    if (!source) {
      return;
    }

    appliedPlacesRef.current = { places, activePointSlugs };
    clusterIndexVersionRef.current += 1;
    source.setData(toMapPlaces(places, activePointSlugs));
  }, [
    activePointSlugs,
    appliedPlacesRef,
    clusterIndexVersionRef,
    isMapLoaded,
    mapRef,
    places,
  ]);
}
