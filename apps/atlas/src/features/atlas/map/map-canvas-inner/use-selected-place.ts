import type { GeoJSONSource, Map as MapLibreMap } from 'maplibre-gl';
import { useEffect, useRef, type RefObject } from 'react';

import type {
  JourneyFeatureCollection,
  PlaceFeatureCollection,
} from '@/domains/places';

import { SELECTED_LAYER_ID, SELECTED_SOURCE_ID } from '../map-config';
import { selectedPlaceFilter, toSelectedPlaceData } from './layers';
import { journeyStopSlugs, selectJourney } from './journey';

/** Keep the selected-place marker and its fly-to behavior in sync with the URL. */
export function useSelectedPlace({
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
  const lastFlownSlugRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isMapLoaded) {
      return;
    }

    const map = mapRef.current;

    if (!map || !map.getLayer(SELECTED_LAYER_ID)) {
      return;
    }

    const scopeSlugs = journeyStopSlugs(selectJourney(journeys, selectedJourneyId));

    map.getSource<GeoJSONSource>(SELECTED_SOURCE_ID)?.setData(
      toSelectedPlaceData(places, selectedSlug),
    );
    map.setFilter(SELECTED_LAYER_ID, selectedPlaceFilter(selectedSlug, scopeSlugs));

    if (!selectedSlug) {
      lastFlownSlugRef.current = null;
      return;
    }

    // A selected journey owns the viewport: the route fit must stay visible,
    // including while the guide steps through stops.
    if (selectedJourneyId) {
      lastFlownSlugRef.current = selectedSlug;
      return;
    }

    if (lastFlownSlugRef.current === selectedSlug) {
      return;
    }

    const feature = places?.features.find(
      (item) => item.properties.slug === selectedSlug,
    );

    if (!feature) {
      return;
    }

    const [lng, lat] = feature.geometry.coordinates;

    if (typeof lng !== 'number' || typeof lat !== 'number') {
      return;
    }

    map.flyTo({
      center: [lng, lat],
      zoom: Math.max(map.getZoom(), 7),
    });
    lastFlownSlugRef.current = selectedSlug;
  }, [isMapLoaded, journeys, mapRef, places, selectedJourneyId, selectedSlug]);
}
