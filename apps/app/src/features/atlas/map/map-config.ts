import type {
  CircleLayerSpecification,
  SymbolLayerSpecification,
} from 'maplibre-gl';

// Bundled, trimmed OpenFreeMap Liberty style. Override with a hosted style URL.
// Bundled editorial style; the app never loads an external style URL.
export const MAP_STYLE_URL = '/styles/atlas.json';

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

export const PLACES_LABELS_LAYER_ID = 'places-labels';

/** Tier 3 places are held back until the map is close enough to matter. */
export const PLACES_LABELS_MINOR_LAYER_ID = 'places-labels-minor';

export const MAP_COLORS = {
  places: '#D7B77B',
  selected: '#A56F4D',
  stroke: '#FFFFFF',
  label: '#394B4A',
  labelHalo: '#F4F1E9',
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

export const PLACES_LABELS_FONT = ['Noto Sans Regular'];

export const PLACES_LABELS_PAINT: SymbolLayerSpecification['paint'] = {
  'text-color': MAP_COLORS.label,
  'text-halo-color': MAP_COLORS.labelHalo,
  'text-halo-width': 1.2,
  'text-halo-blur': 0.5,
};

// Served from apps/app/public/maplibre by scripts/copy-maplibre-worker.mjs.
export const MAP_WORKER_URL = '/maplibre/maplibre-gl-worker.mjs';
