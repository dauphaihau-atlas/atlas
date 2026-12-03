'use client';

import 'maplibre-gl/dist/maplibre-gl.css';

import {
  Map as MapLibreMap,
  NavigationControl,
  ScaleControl,
  setWorkerUrl,
  type GeoJSONSource,
  type MapLayerMouseEvent,
} from 'maplibre-gl';
import { useEffect, useRef } from 'react';

import { cn } from '@shared/lib/utils';

import {
  INITIAL_VIEW,
  JOURNEY_FIT_MAX_ZOOM,
  JOURNEY_SOURCE_ID,
  JOURNEY_STOPS_LABEL_LAYER_ID,
  JOURNEY_STOPS_LAYER_ID,
  JOURNEY_STOPS_SOURCE_ID,
  LINES_SOURCE_ID,
  MAP_STYLE_URL,
  MAP_WORKER_URL,
  PLACES_LAYER_ID,
  PLACES_SOURCE_ID,
  SELECTED_LAYER_ID,
} from '../map-config';
import { EMPTY_LINES, EMPTY_PLACES, EMPTY_ROUTE } from './constants';
import {
  buildStops,
  journeyFitPadding,
  journeyStopSlugs,
  routeBounds,
  selectJourney,
} from './journey';
import { addMapSourcesAndLayers, applyPlaceScope, selectedPlaceFilter } from './layers';
import type { MapCanvasProps } from './types';

setWorkerUrl(MAP_WORKER_URL);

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

export default function MapCanvasInner({
  places,
  lines,
  journeys,
  selectedSlug,
  selectedJourneyId,
  onSelectPlace,
  className,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const placesRef = useRef(places);
  const linesRef = useRef(lines);
  const journeysRef = useRef(journeys);
  const onSelectPlaceRef = useRef(onSelectPlace);
  const selectedJourneyIdRef = useRef(selectedJourneyId);
  const lastFlownSlugRef = useRef<string | null>(null);
  const lastFittedJourneyRef = useRef<string | null>(null);

  useEffect(() => {
    onSelectPlaceRef.current = onSelectPlace;
  }, [onSelectPlace]);

  useEffect(() => {
    placesRef.current = places;

    mapRef.current
      ?.getSource<GeoJSONSource>(PLACES_SOURCE_ID)
      ?.setData(places ?? EMPTY_PLACES);
  }, [places]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const map = new MapLibreMap({
      container,
      style: MAP_STYLE_URL,
      center: [...INITIAL_VIEW.center],
      zoom: INITIAL_VIEW.zoom,
      minZoom: INITIAL_VIEW.minZoom,
      maxZoom: INITIAL_VIEW.maxZoom,
      maxBounds: INITIAL_VIEW.maxBounds,
    });

    mapRef.current = map;


    map.addControl(new NavigationControl(), 'top-right');
    map.addControl(new ScaleControl({ unit: 'metric' }), 'bottom-left');

    const handleClick = (event: MapLayerMouseEvent) => {
      const slug = event.features?.[0]?.properties?.['slug'] as unknown;

      if (typeof slug === 'string') {
        onSelectPlaceRef.current(slug);
      }
    };
    const handleMouseEnter = () => {
      map.getCanvas().style.cursor = 'pointer';
    };
    const handleMouseLeave = () => {
      map.getCanvas().style.cursor = '';
    };

    for (const layerId of [
      PLACES_LAYER_ID,
      JOURNEY_STOPS_LAYER_ID,
      JOURNEY_STOPS_LABEL_LAYER_ID,
    ]) {
      map.on('click', layerId, handleClick);
      map.on('mouseenter', layerId, handleMouseEnter);
      map.on('mouseleave', layerId, handleMouseLeave);
    }

    map.on('load', () => {
      const journey = selectJourney(journeysRef.current, selectedJourneyIdRef.current);

      addMapSourcesAndLayers(map, {
        places: placesRef.current,
        lines: linesRef.current,
        journey,
      });
      applyPlaceScope(map, journeyStopSlugs(journey));
    });

    const resizeObserver = new ResizeObserver(() => {
      if (mapRef.current === map) {
        map.resize();
      }
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      lastFlownSlugRef.current = null;
      lastFittedJourneyRef.current = null;

    };
  }, []);

  useEffect(() => {
    linesRef.current = lines;

    mapRef.current
      ?.getSource<GeoJSONSource>(LINES_SOURCE_ID)
      ?.setData(lines ?? EMPTY_LINES);
  }, [lines]);

  useEffect(() => {
    journeysRef.current = journeys;
    selectedJourneyIdRef.current = selectedJourneyId;

    const map = mapRef.current;
    const feature = selectJourney(journeys, selectedJourneyId);

    if (!map) {
      return;
    }

    const bounds = routeBounds(feature);
    const shouldFit = Boolean(
      selectedJourneyId
      && bounds
      && lastFittedJourneyRef.current !== selectedJourneyId,
    );

    const apply = () => {
      map.getSource<GeoJSONSource>(JOURNEY_SOURCE_ID)?.setData(
        feature ? { type: 'FeatureCollection', features: [feature] } : EMPTY_ROUTE,
      );
      map.getSource<GeoJSONSource>(JOURNEY_STOPS_SOURCE_ID)?.setData(buildStops(feature));
    };

    const fit = () => {
      if (!shouldFit || !bounds) {
        return;
      }

      fitJourney(map, bounds);
      lastFittedJourneyRef.current = selectedJourneyId;
    };

    if (map.getSource(JOURNEY_SOURCE_ID)) {
      apply();
      fit();

      if (!selectedJourneyId) {
        lastFittedJourneyRef.current = null;
      }

      return;
    }

    const handleLoad = () => {
      apply();
      fit();
    };

    map.once('load', handleLoad);

    return () => {
      map.off('load', handleLoad);
    };
  }, [journeys, selectedJourneyId]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map) {
      return;
    }

    const slugs = journeyStopSlugs(selectJourney(journeys, selectedJourneyId));

    if (map.getLayer(PLACES_LAYER_ID)) {
      applyPlaceScope(map, slugs);
      return;
    }

    const handleLoad = () => applyPlaceScope(map, slugs);

    map.once('load', handleLoad);

    return () => {
      map.off('load', handleLoad);
    };
  }, [journeys, selectedJourneyId]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map) {
      return;
    }

    const scopeSlugs = journeyStopSlugs(selectJourney(journeys, selectedJourneyId));

    const applySelection = () => {
      if (!map.getLayer(SELECTED_LAYER_ID)) {
        return;
      }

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

      const feature = placesRef.current?.features.find(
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
    };

    if (map.getLayer(SELECTED_LAYER_ID)) {
      applySelection();
      return;
    }

    map.once('load', applySelection);

    return () => {
      map.off('load', applySelection);
    };
  }, [journeys, places, selectedJourneyId, selectedSlug]);

  return <div ref={containerRef} className={cn('h-full w-full', className)} />;
}
