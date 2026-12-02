import type {
  FilterSpecification,
  Map as MapLibreMap,
} from 'maplibre-gl';

import type {
  JourneyFeature,
  PlaceFeatureCollection,
  PlaceLineFeatureCollection,
} from '@/domains/places';

import {
  JOURNEY_LAYER_ID,
  JOURNEY_LINE_PAINT,
  JOURNEY_SOURCE_ID,
  JOURNEY_STOPS_LABEL_LAYER_ID,
  JOURNEY_STOPS_LABEL_LAYOUT,
  JOURNEY_STOPS_LABEL_PAINT,
  JOURNEY_STOPS_LAYER_ID,
  JOURNEY_STOPS_PAINT,
  JOURNEY_STOPS_SOURCE_ID,
  LINES_LAYER_ID,
  LINES_PAINT,
  LINES_SOURCE_ID,
  PLACES_CIRCLE_PAINT,
  PLACES_LABELS_FONT,
  PLACES_LABELS_LAYER_ID,
  PLACES_LABELS_MINOR_LAYER_ID,
  PLACES_LABELS_PAINT,
  PLACES_LAYER_ID,
  PLACES_SOURCE_ID,
  SELECTED_CIRCLE_PAINT,
  SELECTED_LAYER_ID,
} from '../map-config';
import { EMPTY_LINES, EMPTY_PLACES, EMPTY_ROUTE } from './constants';
import { buildStops } from './journey';

const PLACES_LABELS_TIER_FILTER = ['<=', ['get', 'tier'], 2] as FilterSpecification;
const PLACES_LABELS_MINOR_TIER_FILTER = ['==', ['get', 'tier'], 3] as FilterSpecification;

type MapData = {
  places: PlaceFeatureCollection | undefined;
  lines: PlaceLineFeatureCollection | undefined;
  journey: JourneyFeature | undefined;
};

export function addMapSourcesAndLayers(map: MapLibreMap, { places, lines, journey }: MapData) {
  map.addSource(PLACES_SOURCE_ID, {
    type: 'geojson',
    data: places ?? EMPTY_PLACES,
  });
  map.addSource(LINES_SOURCE_ID, {
    type: 'geojson',
    data: lines ?? EMPTY_LINES,
  });
  map.addSource(JOURNEY_SOURCE_ID, {
    type: 'geojson',
    data: journey
      ? { type: 'FeatureCollection', features: [journey] }
      : EMPTY_ROUTE,
  });
  map.addSource(JOURNEY_STOPS_SOURCE_ID, {
    type: 'geojson',
    data: buildStops(journey),
  });
  map.addLayer({
    id: LINES_LAYER_ID,
    type: 'line',
    source: LINES_SOURCE_ID,
    paint: LINES_PAINT,
  });
  map.addLayer({
    id: JOURNEY_LAYER_ID,
    type: 'line',
    source: JOURNEY_SOURCE_ID,
    paint: JOURNEY_LINE_PAINT,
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
  map.addLayer({
    id: JOURNEY_STOPS_LAYER_ID,
    type: 'circle',
    source: JOURNEY_STOPS_SOURCE_ID,
    paint: JOURNEY_STOPS_PAINT,
  });
  map.addLayer({
    id: JOURNEY_STOPS_LABEL_LAYER_ID,
    type: 'symbol',
    source: JOURNEY_STOPS_SOURCE_ID,
    layout: JOURNEY_STOPS_LABEL_LAYOUT,
    paint: JOURNEY_STOPS_LABEL_PAINT,
  });
}

function placeScopeFilter(slugs: string[]): FilterSpecification | null {
  if (slugs.length === 0) {
    return null;
  }

  return ['in', ['get', 'slug'], ['literal', slugs]] as FilterSpecification;
}

function combineFilters(
  base: FilterSpecification,
  scope: FilterSpecification | null,
): FilterSpecification {
  return scope ? (['all', base, scope] as FilterSpecification) : base;
}

export function applyPlaceScope(map: MapLibreMap, slugs: string[]) {
  if (!map.getLayer(PLACES_LAYER_ID)) {
    return;
  }

  const scope = placeScopeFilter(slugs);

  map.setFilter(PLACES_LAYER_ID, scope);
  map.setFilter(
    PLACES_LABELS_LAYER_ID,
    combineFilters(PLACES_LABELS_TIER_FILTER, scope),
  );
  map.setFilter(
    PLACES_LABELS_MINOR_LAYER_ID,
    combineFilters(PLACES_LABELS_MINOR_TIER_FILTER, scope),
  );
}

export function selectedPlaceFilter(
  slug: string | null,
  scopeSlugs: string[],
): FilterSpecification {
  const selected = ['==', ['get', 'slug'], slug ?? ''] as FilterSpecification;
  const scope = placeScopeFilter(scopeSlugs);

  return scope ? (['all', selected, scope] as FilterSpecification) : selected;
}
