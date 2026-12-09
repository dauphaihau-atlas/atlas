import type {
  CircleLayerSpecification,
  ExpressionSpecification,
  LineLayerSpecification,
  SymbolLayerSpecification,
} from 'maplibre-gl';

// Bundled, trimmed OpenFreeMap Liberty style. Override with a hosted style URL.
// Bundled editorial style; the app never loads an external style URL.
export const MAP_STYLE_URL = '/styles/map.json';

/** Widest frame the bundled style can paint without empty gray ocean. */
const WIDEST_ZOOM = 2;

export const INITIAL_VIEW = {
  center: [35.2137, 31.7683] as [number, number],
  // The atlas opens at its widest frame; maxBounds keeps the camera inside the
  // painted region even when the viewport could show more.
  zoom: WIDEST_ZOOM,
  minZoom: WIDEST_ZOOM,
  maxZoom: 22,
  // Broad Eastern-hemisphere footprint: the Levant and the Pauline route west
  // to Rome (12.4964E, 41.9028N) stay inside, while the frame also reaches
  // London (-0.1276E, 51.5072N), West Africa (Liberia/Mali ~-10E, 6..17N),
  // and Iran/Pakistan/Kazakhstan (~45..80E, 30..55N) for the world view.
  maxBounds: [
    [-20, -5],
    [90, 60],
  ] as [[number, number], [number, number]],
};

/** Journeys fit as one overview rather than zooming to a single stop. */
export const JOURNEY_FIT_MAX_ZOOM = 8;

/** Base breathing room around a fitted journey, in CSS pixels. */
export const JOURNEY_FIT_PADDING = 48;

export const PLACES_SOURCE_ID = 'places';

/** Groups places that sit within {@link PLACES_CLUSTER_RADIUS} pixels. */
export const PLACES_CLUSTER_LAYER_ID = 'places-clusters';

export const PLACES_CLUSTER_ACTIVE_RING_LAYER_ID = 'places-cluster-active-ring';

export const PLACES_CLUSTER_COUNT_LAYER_ID = 'places-cluster-count';

/** Overlay that marks the group containing the selected place. */
export const SELECTED_CLUSTER_SOURCE_ID = 'selected-cluster';

export const SELECTED_CLUSTER_LAYER_ID = 'selected-cluster-circle';

export const SELECTED_CLUSTER_COUNT_LAYER_ID = 'selected-cluster-count';

export const SELECTED_CLUSTER_LABEL_LAYER_ID = 'selected-cluster-label';

/**
 * Fallback proximity radius and the value used by the last clustered zoom
 * band; lower zooms widen it via {@link placesClusterRadiusAtZoom}.
 */
export const PLACES_CLUSTER_RADIUS = 26;

/** Shrinks the cluster radius to exact-coordinate groups at the last zoom. */
export const PLACES_CLUSTER_POINT_RADIUS = 0;

/**
 * Clusters are generated through the map's last zoom. The radius shrinks at
 * that zoom, so only places sharing an exact coordinate remain grouped while
 * nearby places render individually.
 */
export const PLACES_CLUSTER_MAX_ZOOM = INITIAL_VIEW.maxZoom;

/**
 * Cluster radius per zoom band. A wider radius at continental zoom merges
 * nearby places into fewer groups; it shrinks toward exact-coordinate groups
 * at the last zoom, where {@link PLACES_CLUSTER_POINT_RADIUS} takes over.
 */
const PLACES_CLUSTER_RADIUS_BY_ZOOM: ReadonlyArray<{
  readonly belowZoom: number;
  readonly radius: number;
}> = [
  { belowZoom: 5, radius: 80 },
  { belowZoom: 6, radius: 64 },
  { belowZoom: 7, radius: 52 },
  { belowZoom: 8, radius: 42 },
  { belowZoom: 9, radius: 34 },
  { belowZoom: 10, radius: 30 },
  { belowZoom: 11, radius: 28 },
  { belowZoom: 12, radius: 26 },
  { belowZoom: 13, radius: 20 },
  { belowZoom: 14, radius: 14 },
  { belowZoom: 15, radius: 10 },
  { belowZoom: 16, radius: 6 },
  { belowZoom: 17, radius: 3 },
  { belowZoom: INITIAL_VIEW.maxZoom, radius: 1 },
];

export function placesClusterRadiusAtZoom(zoom: number): number {
  for (const { belowZoom, radius } of PLACES_CLUSTER_RADIUS_BY_ZOOM) {
    if (zoom < belowZoom) {
      return radius;
    }
  }

  return PLACES_CLUSTER_POINT_RADIUS;
}

export const PLACES_LAYER_ID = 'places-markers';

/** Base-map city labels that duplicate clustered place names at low zoom. */
export const BASE_CITY_LABEL_LAYER_ID = 'label_city';

/** The selected place lives in its own unclustered source so it never hides. */
export const SELECTED_SOURCE_ID = 'selected-place';

export const SELECTED_LAYER_ID = 'places-selected';

export const PLACES_LABELS_LAYER_ID = 'places-labels';

/** Tier 3 places are held back until the map is close enough to matter. */
export const PLACES_LABELS_MINOR_LAYER_ID = 'places-labels-minor';

export const LINES_SOURCE_ID = 'place-lines';

export const LINES_LAYER_ID = 'place-lines-waterway';

export const JOURNEY_SOURCE_ID = 'journey-route';

export const JOURNEY_LAYER_ID = 'journey-route-line';

export const JOURNEY_STOPS_SOURCE_ID = 'journey-stops';

export const JOURNEY_STOPS_LAYER_ID = 'journey-stops-markers';

export const JOURNEY_STOPS_LABEL_LAYER_ID = 'journey-stops-numbers';

export const MAP_COLORS = {
  selected: '#A56F4D',
  stroke: '#FFFFFF',
  label: '#394B4A',
  labelHalo: 'rgba(244,241,233,0.85)',
  waterway: '#7C9FA6',
  journey: '#A56F4D',
  // Mirrors the --confidence-* tokens in src/shared/styles/globals.css.
  confidenceHigh: '#3F7F74',
  confidenceMedium: '#C98A4B',
  confidenceLow: '#A25A3F',
  confidenceUncertain: '#8A8F8C',
  activeGroup: '#20231F',
  cluster: '#FFFFFF',
  clusterStroke: '#20231F',
  clusterText: '#20231F',
} as const;

/**
 * `confidence` is flattened onto the source features so MapLibre expressions
 * can read it; the nested `identification.confidence` stays untouched.
 */
export const PLACE_CONFIDENCE_COLOR_EXPRESSION: ExpressionSpecification = [
  'match',
  ['get', 'confidence'],
  'high', MAP_COLORS.confidenceHigh,
  'medium', MAP_COLORS.confidenceMedium,
  'low', MAP_COLORS.confidenceLow,
  MAP_COLORS.confidenceUncertain,
];

export const PLACES_CIRCLE_PAINT: CircleLayerSpecification['paint'] = {
  'circle-color': PLACE_CONFIDENCE_COLOR_EXPRESSION,
  'circle-radius': 6,
  'circle-stroke-width': 2,
  'circle-stroke-color': MAP_COLORS.stroke,
};

export const PLACES_CLUSTER_CIRCLE_RADIUS: ExpressionSpecification = [
  'step',
  ['get', 'point_count'],
  14,
  10, 18,
  50, 22,
];

/**
 * Pixel radius a cluster badge renders at for its point count. Mirrors
 * {@link PLACES_CLUSTER_CIRCLE_RADIUS} so collision checks match the painted
 * circle instead of re-deriving the step stops.
 */
export function clusterRadiusForCount(pointCount: number): number {
  if (pointCount >= 50) {
    return 22;
  }

  if (pointCount >= 10) {
    return 18;
  }

  return 14;
}

export const PLACES_CLUSTER_ACTIVE_RING_RADIUS: ExpressionSpecification = [
  'step',
  ['get', 'point_count'],
  19,
  10, 23,
  50, 27,
];

export const PLACES_CLUSTER_ACTIVE_RING_PAINT: CircleLayerSpecification['paint'] = {
  'circle-color': 'transparent',
  'circle-radius': PLACES_CLUSTER_ACTIVE_RING_RADIUS,
  'circle-stroke-width': 2,
  'circle-stroke-color': MAP_COLORS.activeGroup,
  'circle-stroke-opacity': 0.45,
};

export const PLACES_CLUSTER_PAINT: CircleLayerSpecification['paint'] = {
  'circle-color': MAP_COLORS.cluster,
  'circle-radius': PLACES_CLUSTER_CIRCLE_RADIUS,
  'circle-stroke-width': 2,
  'circle-stroke-color': MAP_COLORS.clusterStroke,
};

export const PLACES_CLUSTER_COUNT_LAYOUT: SymbolLayerSpecification['layout'] = {
  'text-field': ['get', 'point_count_abbreviated'],
  'text-font': ['Noto Sans Regular'],
  'text-size': 11,
  'text-anchor': 'center',
  'text-allow-overlap': true,
  'text-ignore-placement': true,
};

export const PLACES_CLUSTER_COUNT_PAINT: SymbolLayerSpecification['paint'] = {
  'text-color': MAP_COLORS.clusterText,
  'text-halo-color': MAP_COLORS.cluster,
  'text-halo-width': 0.5,
};

export const SELECTED_CLUSTER_PAINT: CircleLayerSpecification['paint'] = {
  'circle-color': MAP_COLORS.activeGroup,
  'circle-radius': PLACES_CLUSTER_CIRCLE_RADIUS,
  'circle-stroke-width': 2,
  'circle-stroke-color': MAP_COLORS.stroke,
};

export const SELECTED_CLUSTER_COUNT_PAINT: SymbolLayerSpecification['paint'] = {
  'text-color': MAP_COLORS.stroke,
  'text-halo-color': MAP_COLORS.activeGroup,
  'text-halo-width': 0.5,
};

export const SELECTED_CLUSTER_LABEL_LAYOUT: SymbolLayerSpecification['layout'] = {
  'text-field': ['get', 'label'],
  'text-font': ['Noto Sans Bold'],
  'text-size': 13,
  'text-anchor': 'left',
  'text-justify': 'left',
  'text-offset': [2.2, 0],
  'text-allow-overlap': true,
  'text-ignore-placement': true,
};

export const SELECTED_CLUSTER_LABEL_PAINT: SymbolLayerSpecification['paint'] = {
  'text-color': MAP_COLORS.activeGroup,
  'text-halo-color': MAP_COLORS.labelHalo,
  'text-halo-width': 1.4,
};

export const SELECTED_CIRCLE_PAINT: CircleLayerSpecification['paint'] = {
  'circle-color': MAP_COLORS.activeGroup,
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
  'text-opacity': [
    'case',
    ['boolean', ['feature-state', 'clusterHidden'], false],
    0,
    1,
  ] as ExpressionSpecification,
};

export const LINES_PAINT: LineLayerSpecification['paint'] = {
  'line-color': MAP_COLORS.waterway,
  'line-width': [
    'interpolate',
    ['linear'],
    ['zoom'],
    4, 1.2,
    8, 2.6,
  ],
  'line-opacity': 0.85,
};

export const JOURNEY_LINE_PAINT: LineLayerSpecification['paint'] = {
  'line-color': MAP_COLORS.journey,
  'line-width': 2.5,
  'line-dasharray': [2, 1.5],
  'line-opacity': 0.9,
};

export const JOURNEY_STOPS_PAINT: CircleLayerSpecification['paint'] = {
  'circle-color': [
    'case',
    ['==', ['get', 'selected'], 1],
    MAP_COLORS.activeGroup,
    PLACE_CONFIDENCE_COLOR_EXPRESSION,
  ],
  'circle-radius': 9,
  'circle-stroke-width': 2,
  'circle-stroke-color': MAP_COLORS.stroke,
};

export const JOURNEY_STOPS_LABEL_LAYOUT: SymbolLayerSpecification['layout'] = {
  'text-field': ['get', 'label'],
  'text-font': ['Noto Sans Regular'],
  'text-size': 10,
  'text-anchor': 'center',
  'text-allow-overlap': true,
  'text-ignore-placement': true,
};

export const JOURNEY_STOPS_LABEL_PAINT: SymbolLayerSpecification['paint'] = {
  'text-color': MAP_COLORS.stroke,
  'text-halo-color': MAP_COLORS.activeGroup,
  'text-halo-width': 1.4,
};

// Served from public/maplibre by scripts/copy-maplibre-worker.mjs.
export const MAP_WORKER_URL = '/maplibre/maplibre-gl-worker.mjs';
