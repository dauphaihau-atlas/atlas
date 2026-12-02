'use client';

import 'maplibre-gl/dist/maplibre-gl.css';

import {
  Map as MapLibreMap,
  NavigationControl,
  ScaleControl,
  setWorkerUrl,
  type FilterSpecification,
  type GeoJSONSource,
  type MapLayerMouseEvent,
} from 'maplibre-gl';
import { useEffect, useRef } from 'react';

import { cn } from '@shared/lib/utils';

import type { PlaceFeatureCollection } from '@/domains/places/places-types';

import {
  INITIAL_VIEW,
  MAP_STYLE_URL,
  MAP_WORKER_URL,
  PLACES_CIRCLE_PAINT,
  PLACES_LABELS_FONT,
  PLACES_LABELS_LAYER_ID,
  PLACES_LABELS_MINOR_LAYER_ID,
  PLACES_LABELS_PAINT,
  PLACES_LAYER_ID,
  PLACES_SOURCE_ID,
  SELECTED_CIRCLE_PAINT,
  SELECTED_LAYER_ID,
} from './map-config';

setWorkerUrl(MAP_WORKER_URL);

export type MapCanvasProps = {
  places: PlaceFeatureCollection | undefined;
  selectedSlug: string | null;
  onSelectPlace: (slug: string) => void;
  className?: string;
};

const EMPTY_PLACES: PlaceFeatureCollection = {
  type: 'FeatureCollection',
  features: [],
};

export default function MapCanvasInner({
  places,
  selectedSlug,
  onSelectPlace,
  className,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const placesRef = useRef(places);
  const onSelectPlaceRef = useRef(onSelectPlace);
  const lastFlownSlugRef = useRef<string | null>(null);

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

    map.on('click', PLACES_LAYER_ID, handleClick);
    map.on('mouseenter', PLACES_LAYER_ID, handleMouseEnter);
    map.on('mouseleave', PLACES_LAYER_ID, handleMouseLeave);

    map.on('load', () => {
      map.addSource(PLACES_SOURCE_ID, {
        type: 'geojson',
        data: placesRef.current ?? EMPTY_PLACES,
      });
      map.addLayer({
        id: PLACES_LAYER_ID,
        type: 'circle',
        source: PLACES_SOURCE_ID,
        paint: PLACES_CIRCLE_PAINT,
      });
      map.addLayer({
        id: SELECTED_LAYER_ID,
        type: 'circle',
        source: PLACES_SOURCE_ID,
        filter: ['==', ['get', 'slug'], ''] as FilterSpecification,
        paint: SELECTED_CIRCLE_PAINT,
      });
      map.addLayer({
        id: PLACES_LABELS_LAYER_ID,
        type: 'symbol',
        source: PLACES_SOURCE_ID,
        minzoom: 4,
        filter: ['<=', ['get', 'tier'], 2] as FilterSpecification,
        layout: {
          'text-field': ['get', 'name'],
          'text-font': PLACES_LABELS_FONT,
          'text-size': [
            'interpolate',
            ['linear'],
            ['zoom'],
            4, 11,
            7, 12,
            9, 13,
            12, 14,
          ],
          'symbol-sort-key': ['get', 'tier'],
          'text-anchor': 'top',
          'text-offset': [0, 0.9],
          'text-allow-overlap': false,
          'text-ignore-placement': false,
        },
        paint: PLACES_LABELS_PAINT,
      });
      map.addLayer({
        id: PLACES_LABELS_MINOR_LAYER_ID,
        type: 'symbol',
        source: PLACES_SOURCE_ID,
        minzoom: 8,
        filter: ['==', ['get', 'tier'], 3] as FilterSpecification,
        layout: {
          'text-field': ['get', 'name'],
          'text-font': PLACES_LABELS_FONT,
          'text-size': [
            'interpolate',
            ['linear'],
            ['zoom'],
            8, 12,
            10, 13,
            12, 14,
          ],
          'symbol-sort-key': ['get', 'tier'],
          'text-anchor': 'top',
          'text-offset': [0, 0.9],
          'text-allow-overlap': false,
          'text-ignore-placement': false,
        },
        paint: PLACES_LABELS_PAINT,
      });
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
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;

    if (!map) {
      return;
    }

    const applySelection = () => {
      if (!map.getLayer(SELECTED_LAYER_ID)) {
        return;
      }

      map.setFilter(SELECTED_LAYER_ID, [
        '==',
        ['get', 'slug'],
        selectedSlug ?? '',
      ] as FilterSpecification);

      if (!selectedSlug) {
        lastFlownSlugRef.current = null;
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
  }, [places, selectedSlug]);

  return <div ref={containerRef} className={cn('h-full w-full', className)} />;
}
