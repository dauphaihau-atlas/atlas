import type { GeoJSONSource, Map as MapLibreMap } from 'maplibre-gl';
import { useEffect, type RefObject } from 'react';

import type { PlaceLineFeatureCollection } from '@/domains/places';

import { LINES_SOURCE_ID } from '../map-config';
import { EMPTY_LINES } from './constants';

/** Keep the waterway/line source in sync with the localized dataset. */
export function useLinesSource({
  mapRef,
  isMapLoaded,
  lines,
}: {
  mapRef: RefObject<MapLibreMap | null>;
  isMapLoaded: boolean;
  lines: PlaceLineFeatureCollection | undefined;
}) {
  useEffect(() => {
    if (!isMapLoaded) {
      return;
    }

    mapRef.current
      ?.getSource<GeoJSONSource>(LINES_SOURCE_ID)
      ?.setData(lines ?? EMPTY_LINES);
  }, [isMapLoaded, lines, mapRef]);
}
