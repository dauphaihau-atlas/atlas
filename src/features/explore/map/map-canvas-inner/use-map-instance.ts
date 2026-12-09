import {
  AttributionControl,
  Map as MapLibreMap,
  NavigationControl,
  ScaleControl,
  setWorkerUrl,
  type GeoJSONSource,
} from 'maplibre-gl';
import {
  useEffect, useRef, useState, type RefObject,
} from 'react';

import type {
  JourneyFeatureCollection,
  PlaceFeatureCollection,
  PlaceLineFeatureCollection,
} from '@/domains/places';

import {
  INITIAL_VIEW,
  MAP_STYLE_URL,
  MAP_WORKER_URL,
  PLACES_CLUSTER_MAX_ZOOM,
  PLACES_SOURCE_ID,
  placesClusterRadiusAtZoom,
} from '../map-config';
import { applyCountryLabelLocale } from './base-map-labels';
import { addMapSourcesAndLayers, applyPlaceScope } from './layers';
import { journeyStopSlugs, selectJourney } from './journey';
import { bindMapInteractions } from './map-interactions';
import type { AppliedPlaces } from './use-place-source';
import { useLatestRef } from './use-latest-ref';

setWorkerUrl(MAP_WORKER_URL);

/** Test-only bridge: the live map instance, exposed in non-production builds. */
export type AtlasMapBridge = {
  __atlasMap?: MapLibreMap;
};

type MapInstanceOptions = {
  containerRef: RefObject<HTMLDivElement | null>;
  places: PlaceFeatureCollection | undefined;
  lines: PlaceLineFeatureCollection | undefined;
  journeys: JourneyFeatureCollection | undefined;
  selectedSlug: string | null;
  selectedJourneyId: string | null;
  activePointSlugs: readonly string[] | null;
  onSelectPlace: (slug: string) => void;
  onSelectPointGroup: (slugs: string[]) => void;
  locale: string;
};

export function useMapInstance({
  containerRef,
  places,
  lines,
  journeys,
  selectedSlug,
  selectedJourneyId,
  activePointSlugs,
  onSelectPlace,
  onSelectPointGroup,
  locale,
}: MapInstanceOptions) {
  const mapRef = useRef<MapLibreMap | null>(null);
  const clusterIndexVersionRef = useRef(0);
  const appliedPlacesRef = useRef<AppliedPlaces | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  const placesRef = useLatestRef(places);
  const linesRef = useLatestRef(lines);
  const journeysRef = useLatestRef(journeys);
  const selectedSlugRef = useLatestRef(selectedSlug);
  const selectedJourneyIdRef = useLatestRef(selectedJourneyId);
  const activePointSlugsRef = useLatestRef(activePointSlugs);
  const onSelectPlaceRef = useLatestRef(onSelectPlace);
  const onSelectPointGroupRef = useLatestRef(onSelectPointGroup);
  const localeRef = useLatestRef(locale);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    setIsMapLoaded(false);

    const map = new MapLibreMap({
      container,
      style: MAP_STYLE_URL,
      center: [...INITIAL_VIEW.center],
      zoom: INITIAL_VIEW.zoom,
      minZoom: INITIAL_VIEW.minZoom,
      maxZoom: INITIAL_VIEW.maxZoom,
      maxBounds: INITIAL_VIEW.maxBounds,
      attributionControl: false,
    });

    mapRef.current = map;

    if (process.env.NODE_ENV !== 'production') {
      (window as unknown as AtlasMapBridge).__atlasMap = map;
    }

    map.addControl(new NavigationControl(), 'top-right');
    map.addControl(new ScaleControl({ unit: 'metric' }), 'bottom-left');
    map.addControl(new AttributionControl({ compact: true }));

    const attributionEl = map
      .getContainer()
      .querySelector('.maplibregl-ctrl-attrib');

    const collapseAttribution = () => {
      attributionEl?.classList.remove('maplibregl-compact-show');
    };

    collapseAttribution();
    map.on('styledata', collapseAttribution);
    map.on('sourcedata', collapseAttribution);
    map.on('resize', collapseAttribution);

    let appliedClusterRadius = placesClusterRadiusAtZoom(map.getZoom());

    const syncClusterRadius = () => {
      const source = map.getSource<GeoJSONSource>(PLACES_SOURCE_ID);

      if (!source) {
        return;
      }

      const nextRadius = placesClusterRadiusAtZoom(map.getZoom());

      if (nextRadius === appliedClusterRadius) {
        return;
      }

      appliedClusterRadius = nextRadius;
      clusterIndexVersionRef.current += 1;
      void source.setClusterOptions({
        cluster: true,
        clusterRadius: nextRadius,
        clusterMaxZoom: PLACES_CLUSTER_MAX_ZOOM,
      });
    };

    map.on('zoomend', syncClusterRadius);

    bindMapInteractions(map, {
      onSelectPlaceRef,
      onSelectPointGroupRef,
      clusterIndexVersionRef,
    });

    map.on('load', () => {
      const journey = selectJourney(journeysRef.current, selectedJourneyIdRef.current);
      const clusterRadius = placesClusterRadiusAtZoom(map.getZoom());
      appliedClusterRadius = clusterRadius;

      addMapSourcesAndLayers(map, {
        places: placesRef.current,
        lines: linesRef.current,
        journey,
        selectedSlug: selectedSlugRef.current,
        activePointSlugs: activePointSlugsRef.current,
        clusterRadius,
      });
      appliedPlacesRef.current = {
        places: placesRef.current,
        activePointSlugs: activePointSlugsRef.current,
      };
      applyPlaceScope(map, journeyStopSlugs(journey), {
        journeyActive: Boolean(journey),
      });
      applyCountryLabelLocale(map, localeRef.current);
      setIsMapLoaded(true);
    });

    const resizeObserver = new ResizeObserver(() => {
      if (mapRef.current === map) {
        map.resize();
      }
    });

    resizeObserver.observe(container);

    return () => {
      map.off('zoomend', syncClusterRadius);
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      appliedPlacesRef.current = null;

      if (process.env.NODE_ENV !== 'production') {
        const bridge = window as unknown as AtlasMapBridge;

        if (bridge.__atlasMap === map) {
          delete bridge.__atlasMap;
        }
      }
    };
  }, []);

  return {
    mapRef,
    isMapLoaded,
    clusterIndexVersionRef,
    appliedPlacesRef,
  };
}
