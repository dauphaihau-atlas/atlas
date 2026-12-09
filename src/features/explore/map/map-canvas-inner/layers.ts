import type {
  FilterSpecification,
  GeoJSONSource,
  Map as MapLibreMap,
  MapGeoJSONFeature,
} from 'maplibre-gl';

import type {
  JourneyFeature,
  PlaceConfidence,
  PlaceFeature,
  PlaceFeatureCollection,
  PlaceFeatureProperties,
  PlaceLineFeatureCollection,
} from '@/domains/places';

import {
  BASE_CITY_LABEL_LAYER_ID,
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
  PLACES_CLUSTER_ACTIVE_RING_LAYER_ID,
  PLACES_CLUSTER_ACTIVE_RING_PAINT,
  PLACES_CLUSTER_COUNT_LAYER_ID,
  PLACES_CLUSTER_COUNT_LAYOUT,
  PLACES_CLUSTER_COUNT_PAINT,
  PLACES_CLUSTER_LAYER_ID,
  PLACES_CLUSTER_MAX_ZOOM,
  PLACES_CLUSTER_PAINT,
  PLACES_CLUSTER_RADIUS,
  PLACES_LABELS_FONT,
  PLACES_LABELS_LAYER_ID,
  PLACES_LABELS_MINOR_LAYER_ID,
  PLACES_LABELS_PAINT,
  PLACES_LAYER_ID,
  PLACES_SOURCE_ID,
  SELECTED_CIRCLE_PAINT,
  SELECTED_CLUSTER_COUNT_LAYER_ID,
  SELECTED_CLUSTER_COUNT_PAINT,
  SELECTED_CLUSTER_LABEL_LAYER_ID,
  SELECTED_CLUSTER_LABEL_LAYOUT,
  SELECTED_CLUSTER_LABEL_PAINT,
  SELECTED_CLUSTER_LAYER_ID,
  SELECTED_CLUSTER_PAINT,
  SELECTED_CLUSTER_SOURCE_ID,
  SELECTED_LAYER_ID,
  SELECTED_SOURCE_ID,
} from '../map-config';
import { EMPTY_LINES, EMPTY_ROUTE } from './constants';
import { buildStops } from './journey';

const PLACES_LABELS_TIER_FILTER = ['<=', ['get', 'tier'], 2] as FilterSpecification;
const baseCityFilterCache = new WeakMap<MapLibreMap, FilterSpecification | null>();
const PLACES_LABELS_MINOR_TIER_FILTER = ['==', ['get', 'tier'], 3] as FilterSpecification;

/** Cluster features carry `point_count`; only real places may render as points. */
export const PLACES_POINT_FILTER = ['!', ['has', 'point_count']] as FilterSpecification;

export type PlaceMapFeatureProperties = Pick<
  PlaceFeatureProperties,
  'slug' | 'name' | 'tier'
> & {
  confidence: PlaceConfidence;
  active: 0 | 1;
};

export type PlaceMapFeature = {
  type: 'Feature';
  id: string;
  geometry: PlaceFeature['geometry'];
  properties: PlaceMapFeatureProperties;
};

export type PlaceMapCollection = {
  type: 'FeatureCollection';
  features: PlaceMapFeature[];
};

type MapData = {
  places: PlaceFeatureCollection | undefined;
  lines: PlaceLineFeatureCollection | undefined;
  journey: JourneyFeature | undefined;
  activePointSlugs?: readonly string[] | null;
  clusterRadius?: number;
};

const EMPTY_SELECTED: PlaceMapCollection = { type: 'FeatureCollection', features: [] };

function toMapFeature(
  feature: PlaceFeature,
  activeSlugs?: ReadonlySet<string>,
): PlaceMapFeature {
  const { slug, name, tier } = feature.properties;

  return {
    type: 'Feature',
    id: feature.id,
    geometry: feature.geometry,
    properties: {
      slug,
      name,
      tier,
      confidence: feature.properties.identification.confidence,
      active: activeSlugs?.has(slug) ? 1 : 0,
    },
  };
}

/** Project places to the fields MapLibre expressions and queries read. */
export function toMapPlaces(
  places: PlaceFeatureCollection | undefined,
  activePointSlugs?: readonly string[] | null,
): PlaceMapCollection {
  const activeSlugs = activePointSlugs?.length
    ? new Set(activePointSlugs)
    : undefined;

  return {
    type: 'FeatureCollection',
    features: (places?.features ?? []).map((feature) =>
      toMapFeature(feature, activeSlugs)),
  };
}

/** The selected place alone, so its marker survives clustering at low zoom. */
export function toSelectedPlaceData(
  places: PlaceFeatureCollection | undefined,
  slug: string | null,
): PlaceMapCollection {
  const feature = slug
    ? places?.features.find((item) => item.properties.slug === slug)
    : undefined;

  return {
    type: 'FeatureCollection',
    features: feature ? [toMapFeature(feature)] : [],
  };
}

export function addMapSourcesAndLayers(
  map: MapLibreMap,
  {
    places, lines, journey, selectedSlug, activePointSlugs, clusterRadius,
  }: MapData & { selectedSlug?: string | null },
) {
  map.addSource(PLACES_SOURCE_ID, {
    type: 'geojson',
    data: toMapPlaces(places, activePointSlugs),
    // Match feature-state ids to slugs so label visibility can key on a place.
    promoteId: 'slug',
    cluster: true,
    clusterProperties: {
      activeCount: ['+', ['get', 'active']],
    },
    clusterRadius: clusterRadius ?? PLACES_CLUSTER_RADIUS,
    clusterMaxZoom: PLACES_CLUSTER_MAX_ZOOM,
  });
  map.addSource(SELECTED_SOURCE_ID, {
    type: 'geojson',
    data: EMPTY_SELECTED,
  });
  map.addSource(SELECTED_CLUSTER_SOURCE_ID, {
    type: 'geojson',
    data: EMPTY_SELECTED,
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
    data: buildStops(journey, places, selectedSlug),
  });
  // Lines and individual markers sit under basemap labels; our own place labels
  // sit above basemap labels but below cluster badges, shown at every zoom.
  // Labels that overlap a painted cluster badge are hidden through feature
  // state instead of a global minzoom workaround.
  // Pick the first basemap *label* symbol (one that renders text); icon-only
  // symbols like road arrows can come earlier and sit above bridges/buildings.
  const firstSymbolLayerId = map
    .getStyle()
    .layers
    .find((layer) => (
      layer.type === 'symbol'
      && (layer.layout as Record<string, unknown> | undefined)?.['text-field'] !== undefined
    ))
    ?.id;

  map.addLayer({
    id: LINES_LAYER_ID,
    type: 'line',
    source: LINES_SOURCE_ID,
    paint: LINES_PAINT,
  }, firstSymbolLayerId);
  map.addLayer({
    id: JOURNEY_LAYER_ID,
    type: 'line',
    source: JOURNEY_SOURCE_ID,
    paint: JOURNEY_LINE_PAINT,
  }, firstSymbolLayerId);
  map.addLayer({
    id: PLACES_LAYER_ID,
    type: 'circle',
    source: PLACES_SOURCE_ID,
    filter: PLACES_POINT_FILTER,
    paint: PLACES_CIRCLE_PAINT,
  }, firstSymbolLayerId);
  map.addLayer({
    id: SELECTED_LAYER_ID,
    type: 'circle',
    source: SELECTED_SOURCE_ID,
    filter: ['==', ['get', 'slug'], ''] as FilterSpecification,
    paint: SELECTED_CIRCLE_PAINT,
  }, firstSymbolLayerId);
  map.addLayer({
    id: PLACES_LABELS_LAYER_ID,
    type: 'symbol',
    source: PLACES_SOURCE_ID,
    minzoom: 0,
    filter: combineFilters(PLACES_LABELS_TIER_FILTER, PLACES_POINT_FILTER),
    layout: {
      'text-field': ['get', 'name'],
      'text-font': PLACES_LABELS_FONT,
      'text-size': [
        'interpolate',
        ['linear'],
        ['zoom'],
        0, 10,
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
    minzoom: 0,
    filter: combineFilters(PLACES_LABELS_MINOR_TIER_FILTER, PLACES_POINT_FILTER),
    layout: {
      'text-field': ['get', 'name'],
      'text-font': PLACES_LABELS_FONT,
      'text-size': [
        'interpolate',
        ['linear'],
        ['zoom'],
        0, 9,
        4, 10,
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
    id: PLACES_CLUSTER_ACTIVE_RING_LAYER_ID,
    type: 'circle',
    source: PLACES_SOURCE_ID,
    filter: [
      'all',
      ['has', 'point_count'],
      ['>', ['get', 'activeCount'], 0],
    ] as FilterSpecification,
    paint: PLACES_CLUSTER_ACTIVE_RING_PAINT,
  });
  map.addLayer({
    id: PLACES_CLUSTER_LAYER_ID,
    type: 'circle',
    source: PLACES_SOURCE_ID,
    filter: ['has', 'point_count'] as FilterSpecification,
    paint: PLACES_CLUSTER_PAINT,
  });
  map.addLayer({
    id: PLACES_CLUSTER_COUNT_LAYER_ID,
    type: 'symbol',
    source: PLACES_SOURCE_ID,
    filter: ['has', 'point_count'] as FilterSpecification,
    layout: PLACES_CLUSTER_COUNT_LAYOUT,
    paint: PLACES_CLUSTER_COUNT_PAINT,
  });
  map.addLayer({
    id: SELECTED_CLUSTER_LAYER_ID,
    type: 'circle',
    source: SELECTED_CLUSTER_SOURCE_ID,
    paint: SELECTED_CLUSTER_PAINT,
  });
  map.addLayer({
    id: SELECTED_CLUSTER_COUNT_LAYER_ID,
    type: 'symbol',
    source: SELECTED_CLUSTER_SOURCE_ID,
    layout: PLACES_CLUSTER_COUNT_LAYOUT,
    paint: SELECTED_CLUSTER_COUNT_PAINT,
  });
  map.addLayer({
    id: SELECTED_CLUSTER_LABEL_LAYER_ID,
    type: 'symbol',
    source: SELECTED_CLUSTER_SOURCE_ID,
    layout: SELECTED_CLUSTER_LABEL_LAYOUT,
    paint: SELECTED_CLUSTER_LABEL_PAINT,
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
  ...filters: (FilterSpecification | null)[]
): FilterSpecification {
  const present = filters.filter(
    (filter): filter is FilterSpecification => filter !== null,
  );

  if (present.length === 1) {
    return present[0]!;
  }

  return ['all', ...present] as FilterSpecification;
}

/**
 * Journey mode narrows the individual points to its stops and hides the
 * clusters, so numbered groups never mix places from outside the journey.
 */
export function applyPlaceScope(
  map: MapLibreMap,
  slugs: string[],
  { journeyActive = false }: { journeyActive?: boolean } = {},
) {
  if (!map.getLayer(PLACES_LAYER_ID)) {
    return;
  }

  const scope = placeScopeFilter(slugs);

  map.setFilter(PLACES_LAYER_ID, combineFilters(PLACES_POINT_FILTER, scope));
  map.setFilter(
    PLACES_LABELS_LAYER_ID,
    combineFilters(PLACES_LABELS_TIER_FILTER, PLACES_POINT_FILTER, scope),
  );
  map.setFilter(
    PLACES_LABELS_MINOR_LAYER_ID,
    combineFilters(PLACES_LABELS_MINOR_TIER_FILTER, PLACES_POINT_FILTER, scope),
  );

  for (const layerId of [
    PLACES_CLUSTER_LAYER_ID,
    PLACES_CLUSTER_COUNT_LAYER_ID,
    SELECTED_CLUSTER_LAYER_ID,
    SELECTED_CLUSTER_COUNT_LAYER_ID,
    SELECTED_CLUSTER_LABEL_LAYER_ID,
    // The active journey stop replaces the generic selected-place marker.
    SELECTED_LAYER_ID,
  ]) {
    if (map.getLayer(layerId)) {
      map.setLayoutProperty(layerId, 'visibility', journeyActive ? 'none' : 'visible');
    }
  }
}

export function selectedPlaceFilter(
  slug: string | null,
  scopeSlugs: string[],
): FilterSpecification {
  const selected = ['==', ['get', 'slug'], slug ?? ''] as FilterSpecification;
  const scope = placeScopeFilter(scopeSlugs);

  return combineFilters(selected, scope);
}

/** Point the selected-cluster overlay at a cluster, or clear it. */
/** Hide base-map city labels whose names are already represented by a cluster. */
export function setBaseCityLabelExclusions(
  map: MapLibreMap,
  names: string[],
) {
  if (!map.getLayer(BASE_CITY_LABEL_LAYER_ID)) {
    return;
  }

  if (!baseCityFilterCache.has(map)) {
    baseCityFilterCache.set(map, map.getFilter(BASE_CITY_LABEL_LAYER_ID) ?? null);
  }

  const original = baseCityFilterCache.get(map) ?? null;

  if (names.length === 0) {
    map.setFilter(BASE_CITY_LABEL_LAYER_ID, original);
    return;
  }

  const excludedNames = ['literal', names] as unknown as FilterSpecification;
  const exclusion = [
    '!',
    ['any',
      ['in', ['get', 'name_en'], excludedNames],
      ['in', ['get', 'name:en'], excludedNames],
      ['in', ['get', 'name'], excludedNames],
    ],
  ] as unknown as FilterSpecification;

  map.setFilter(
    BASE_CITY_LABEL_LAYER_ID,
    original ? ['all', original, exclusion] as FilterSpecification : exclusion,
  );
}

export function setSelectedClusterData(
  map: MapLibreMap,
  cluster: MapGeoJSONFeature | null,
  label: string,
) {
  const source = map.getSource<GeoJSONSource>(SELECTED_CLUSTER_SOURCE_ID);

  if (!source) {
    return;
  }

  if (map.getLayer(SELECTED_LAYER_ID)) {
    map.setLayoutProperty(
      SELECTED_LAYER_ID,
      'visibility',
      cluster ? 'none' : 'visible',
    );
  }

  if (!cluster) {
    source.setData(EMPTY_SELECTED);
    return;
  }

  source.setData({
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: cluster.geometry,
        properties: {
          ...cluster.properties,
          label,
        },
      },
    ],
  });
}
