import type { GeoJSONSource, Map as MapLibreMap } from 'maplibre-gl';
import { useEffect, useRef, type RefObject } from 'react';

import type {
  JourneyFeatureCollection,
  PlaceFeatureCollection,
} from '@/domains/places';

import {
  INITIAL_VIEW,
  JOURNEY_FIT_MAX_ZOOM,
  JOURNEY_SOURCE_ID,
  JOURNEY_STOPS_SOURCE_ID,
} from '../map-config';
import { EMPTY_ROUTE } from './constants';
import {
  buildStops,
  journeyFitPadding,
  routeBounds,
  selectJourney,
} from './journey';

function fitJourney(
  map: MapLibreMap,
  bounds: [[number, number], [number, number]],
) {
  const container = map.getContainer();
  const compact = window.matchMedia('(max-width: 1023px)').matches;

  map.fitBounds(bounds, {
    padding: journeyFitPadding(
      {
        height: container.clientHeight,
        viewportHeight: window.innerHeight,
      },
      compact,
    ),
    maxZoom: JOURNEY_FIT_MAX_ZOOM,
  });
}

/** Render the selected journey route and its numbered stops. */
export function useJourneyLayer({
  mapRef,
  isMapLoaded,
  journeys,
  selectedJourneyId,
  selectedSlug,
  places,
}: {
  mapRef: RefObject<MapLibreMap | null>;
  isMapLoaded: boolean;
  journeys: JourneyFeatureCollection | undefined;
  selectedJourneyId: string | null;
  selectedSlug: string | null;
  places: PlaceFeatureCollection | undefined;
}) {
  const lastFittedJourneyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isMapLoaded) {
      return;
    }

    const map = mapRef.current;

    if (!map) {
      return;
    }

    const feature = selectJourney(journeys, selectedJourneyId);
    const bounds = routeBounds(feature);
    const shouldFit = Boolean(
      selectedJourneyId
      && bounds
      && lastFittedJourneyRef.current !== selectedJourneyId,
    );
    const shouldResetCamera = Boolean(!selectedJourneyId && lastFittedJourneyRef.current);

    map.getSource<GeoJSONSource>(JOURNEY_SOURCE_ID)?.setData(
      feature ? { type: 'FeatureCollection', features: [feature] } : EMPTY_ROUTE,
    );
    map.getSource<GeoJSONSource>(JOURNEY_STOPS_SOURCE_ID)?.setData(
      buildStops(feature, places, selectedSlug),
    );

    if (shouldFit && bounds) {
      fitJourney(map, bounds);
      lastFittedJourneyRef.current = selectedJourneyId;
      return;
    }

    if (shouldResetCamera) {
      map.easeTo({
        center: INITIAL_VIEW.center,
        zoom: INITIAL_VIEW.zoom,
      });
      lastFittedJourneyRef.current = null;
    }
  }, [isMapLoaded, journeys, mapRef, places, selectedJourneyId, selectedSlug]);
}
