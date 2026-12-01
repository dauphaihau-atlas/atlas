import type { CircleLayerSpecification } from 'maplibre-gl';

export const MAP_STYLE_URL =
  process.env.NEXT_PUBLIC_MAP_STYLE_URL || 'https://demotiles.maplibre.org/style.json';

export const INITIAL_VIEW = {
  center: [35.2137, 31.7683] as [number, number],
  zoom: 5,
  maxZoom: 12,
  maxBounds: [
    [18, 24],
    [45, 45],
  ] as [[number, number], [number, number]],
};

export const PLACES_SOURCE_ID = 'places';

export const PLACES_LAYER_ID = 'places-markers';

export const SELECTED_LAYER_ID = 'places-selected';

export const MAP_COLORS = {
  places: '#D7B77B',
  selected: '#A56F4D',
  stroke: '#FFFFFF',
} as const;

export const PLACES_CIRCLE_PAINT: CircleLayerSpecification['paint'] = {
  'circle-color': MAP_COLORS.places,
  'circle-radius': 6,
  'circle-stroke-width': 2,
  'circle-stroke-color': MAP_COLORS.stroke,
};

export const SELECTED_CIRCLE_PAINT: CircleLayerSpecification['paint'] = {
  'circle-color': MAP_COLORS.selected,
  'circle-radius': 9,
  'circle-stroke-width': 3,
  'circle-stroke-color': MAP_COLORS.stroke,
};

// Served from apps/app/public/maplibre by scripts/copy-maplibre-worker.mjs.
export const MAP_WORKER_URL = '/maplibre/maplibre-gl-worker.mjs';
