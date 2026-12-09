import type { Map as MapLibreMap } from 'maplibre-gl';
import { useEffect, type RefObject } from 'react';

import type { JourneyFeatureCollection } from '@/domains/places';

import { applyPlaceScope } from './layers';
import { journeyStopSlugs, selectJourney } from './journey';

/** Narrow the visible places to the active journey's stops. */
export function usePlaceScope({
  mapRef,
  isMapLoaded,
  journeys,
  selectedJourneyId,
}: {
  mapRef: RefObject<MapLibreMap | null>;
  isMapLoaded: boolean;
  journeys: JourneyFeatureCollection | undefined;
  selectedJourneyId: string | null;
}) {
  useEffect(() => {
    if (!isMapLoaded) {
      return;
    }

    const map = mapRef.current;

    if (!map) {
      return;
    }

    const feature = selectJourney(journeys, selectedJourneyId);

    applyPlaceScope(map, journeyStopSlugs(feature), {
      journeyActive: Boolean(feature),
    });
  }, [isMapLoaded, journeys, mapRef, selectedJourneyId]);
}
