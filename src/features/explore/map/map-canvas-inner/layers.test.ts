import type { Map as MapLibreMap } from 'maplibre-gl';
import {
  describe, expect, test, vi, type Mock,
} from 'vitest';

import type {
  JourneyFeature,
  PlaceFeature,
  PlaceFeatureCollection,
} from '@/domains/places';

import {
  JOURNEY_STOPS_LAYER_ID,
  JOURNEY_STOPS_SOURCE_ID,
  PLACES_CLUSTER_ACTIVE_RING_LAYER_ID,
  PLACES_CLUSTER_COUNT_LAYER_ID,
  PLACES_CLUSTER_LAYER_ID,
  PLACES_CLUSTER_MAX_ZOOM,
  PLACES_CLUSTER_RADIUS,
  PLACES_LABELS_LAYER_ID,
  PLACES_LABELS_MINOR_LAYER_ID,
  PLACES_LABELS_PAINT,
  PLACES_LAYER_ID,
  PLACES_SOURCE_ID,
  SELECTED_CLUSTER_COUNT_LAYER_ID,
  SELECTED_CLUSTER_LABEL_LAYER_ID,
  SELECTED_CLUSTER_LAYER_ID,
  SELECTED_CLUSTER_SOURCE_ID,
  SELECTED_LAYER_ID,
  SELECTED_SOURCE_ID,
} from '../map-config';
import {
  PLACES_POINT_FILTER,
  addMapSourcesAndLayers,
  applyPlaceScope,
  toMapPlaces,
  toSelectedPlaceData,
} from './layers';

function place(slug: string, confidence: PlaceFeature['properties']['identification']['confidence']): PlaceFeature {
  return {
    type: 'Feature',
    id: `place-${slug}`,
    geometry: { type: 'Point', coordinates: [35.2137, 31.7683] },
    properties: {
      slug,
      name: slug,
      category: 'city',
      types: ['settlement'],
      primaryType: 'settlement',
      tier: 1,
      identification: {
        id: `identification-${slug}`,
        modernSiteId: `site-${slug}`,
        status: 'identified',
        confidence,
      },
    },
  };
}

function places(...features: PlaceFeature[]): PlaceFeatureCollection {
  return { type: 'FeatureCollection', features };
}

type MapStub = {
  sources: Map<string, Record<string, unknown>>;
  layers: Map<string, Record<string, unknown>>;
  addSource: Mock<(id: string, spec: Record<string, unknown>) => void>;
  addLayer: Mock<(
    spec: Record<string, unknown> & { id: string },
    beforeId?: string,
  ) => void>;
  getLayer: Mock<(id: string) => Record<string, unknown> | undefined>;
  getStyle: Mock<() => {
    layers: { id: string; type: string; layout?: Record<string, unknown> }[];
  }>;
  setFilter: Mock;
  setLayoutProperty: Mock;
};

function createMapStub(): MapStub {
  const sources = new Map<string, Record<string, unknown>>();
  const layers = new Map<string, Record<string, unknown>>();

  return {
    sources,
    layers,
    addSource: vi.fn((id: string, spec: Record<string, unknown>) => {
      sources.set(id, spec);
    }),
    addLayer: vi.fn((spec: Record<string, unknown> & { id: string }) => {
      layers.set(spec.id, spec);
    }),
    getLayer: vi.fn((id: string) => layers.get(id)),
    getStyle: vi.fn(() => ({
      layers: [
        {
          id: 'road_one_way_arrow',
          type: 'symbol',
          layout: { 'icon-image': 'one-way' },
        },
        {
          id: 'label_city',
          type: 'symbol',
          layout: { 'text-field': ['get', 'name'] },
        },
      ],
    })),
    setFilter: vi.fn(),
    setLayoutProperty: vi.fn(),
  };
}

describe('place source data', () => {
  test('projects map fields without mutating the caller collection', () => {
    const original = places(place('jerusalem', 'high'));
    const source = toMapPlaces(original);

    expect(source.features[0]?.properties).toEqual({
      slug: 'jerusalem',
      name: 'jerusalem',
      tier: 1,
      confidence: 'high',
      active: 0,
    });
    expect(source.features[0]?.properties).not.toHaveProperty('identification');
    expect(source.features[0]?.properties).not.toHaveProperty('selected');
    expect(original.features[0]?.properties).not.toHaveProperty('confidence');
  });

  test('marks chooser places as active without mutating the collection', () => {
    const original = places(place('jerusalem', 'high'), place('rome', 'medium'));
    const source = toMapPlaces(original, ['rome']);

    expect(source.features.map((feature) => feature.properties.active)).toEqual([0, 1]);
    expect(original.features[0]?.properties).not.toHaveProperty('active');
  });

  test('selected data holds only the selected place', () => {
    const collection = places(place('jerusalem', 'high'), place('rome', 'medium'));

    expect(toSelectedPlaceData(collection, 'rome').features).toHaveLength(1);
    expect(toSelectedPlaceData(collection, 'rome').features[0]?.properties.slug).toBe('rome');
    expect(toSelectedPlaceData(collection, null).features).toHaveLength(0);
    expect(toSelectedPlaceData(collection, 'athens').features).toHaveLength(0);
  });
});

describe('map layers', () => {
  test('adds a clustered places source and matching cluster layers', () => {
    const map = createMapStub();

    addMapSourcesAndLayers(map as unknown as MapLibreMap, {
      places: places(place('jerusalem', 'high')),
      lines: undefined,
      journey: undefined,
    });

    expect(map.sources.get(PLACES_SOURCE_ID)).toMatchObject({
      cluster: true,
      promoteId: 'slug',
      clusterRadius: PLACES_CLUSTER_RADIUS,
      clusterMaxZoom: PLACES_CLUSTER_MAX_ZOOM,
      clusterProperties: {
        activeCount: ['+', ['get', 'active']],
      },
    });
    expect(map.layers.get(PLACES_CLUSTER_ACTIVE_RING_LAYER_ID)?.filter).toEqual([
      'all',
      ['has', 'point_count'],
      ['>', ['get', 'activeCount'], 0],
    ]);
    expect(map.layers.get(PLACES_CLUSTER_LAYER_ID)?.filter).toEqual(['has', 'point_count']);
    expect(map.layers.get(PLACES_CLUSTER_COUNT_LAYER_ID)?.type).toBe('symbol');
    expect(map.layers.get(PLACES_LAYER_ID)?.filter).toEqual(PLACES_POINT_FILTER);
    expect(map.layers.get(PLACES_LAYER_ID)?.source).toBe(PLACES_SOURCE_ID);
    expect(map.layers.get(SELECTED_LAYER_ID)?.source).toBe(SELECTED_SOURCE_ID);
    expect(map.sources.has(SELECTED_CLUSTER_SOURCE_ID)).toBe(true);
    expect(map.layers.get(SELECTED_CLUSTER_LAYER_ID)?.source).toBe(
      SELECTED_CLUSTER_SOURCE_ID,
    );
    expect(map.layers.get(SELECTED_CLUSTER_COUNT_LAYER_ID)?.type).toBe('symbol');
    expect(map.layers.get(SELECTED_CLUSTER_LABEL_LAYER_ID)?.type).toBe('symbol');
    expect(map.layers.get(PLACES_LABELS_LAYER_ID)?.filter).toEqual([
      'all',
      ['<=', ['get', 'tier'], 2],
      PLACES_POINT_FILTER,
    ]);
    expect(map.layers.get(PLACES_LABELS_LAYER_ID)?.minzoom).toBe(0);
    expect(map.layers.get(PLACES_LABELS_MINOR_LAYER_ID)?.minzoom).toBe(0);

    const majorTextSize = (map.layers.get(PLACES_LABELS_LAYER_ID)?.layout as {
      'text-size'?: unknown[];
    } | undefined)?.['text-size'];
    const minorTextSize = (map.layers.get(PLACES_LABELS_MINOR_LAYER_ID)?.layout as {
      'text-size'?: unknown[];
    } | undefined)?.['text-size'];

    expect(majorTextSize).toEqual([
      'interpolate',
      ['linear'],
      ['zoom'],
      0, 10,
      4, 11,
      7, 12,
      9, 13,
      12, 14,
    ]);
    expect(minorTextSize).toEqual([
      'interpolate',
      ['linear'],
      ['zoom'],
      0, 9,
      4, 10,
      8, 12,
      10, 13,
      12, 14,
    ]);

    expect(map.layers.get(PLACES_LABELS_LAYER_ID)?.paint).toEqual(PLACES_LABELS_PAINT);
    expect(PLACES_LABELS_PAINT?.['text-opacity']).toEqual([
      'case',
      ['boolean', ['feature-state', 'clusterHidden'], false],
      0,
      1,
    ]);

    const layerIds = Array.from(map.layers.keys());
    expect(layerIds.indexOf(PLACES_LABELS_LAYER_ID)).toBeLessThan(
      layerIds.indexOf(PLACES_CLUSTER_LAYER_ID),
    );
  });

  test('places lines and point markers below basemap labels', () => {
    const map = createMapStub();

    addMapSourcesAndLayers(map as unknown as MapLibreMap, {
      places: places(place('jerusalem', 'high')),
      lines: undefined,
      journey: undefined,
    });

    expect(map.addLayer).toHaveBeenCalledWith(
      expect.objectContaining({ id: PLACES_LAYER_ID }),
      'label_city',
    );
    expect(
      map.addLayer.mock.calls.some(([, beforeId]) => beforeId === 'road_one_way_arrow'),
    ).toBe(false);
  });

  test('keeps clusters, journey stops, and app labels above basemap labels', () => {
    const map = createMapStub();

    addMapSourcesAndLayers(map as unknown as MapLibreMap, {
      places: places(place('jerusalem', 'high')),
      lines: undefined,
      journey: undefined,
    });

    expect(map.addLayer).toHaveBeenCalledWith(
      expect.objectContaining({ id: PLACES_CLUSTER_LAYER_ID }),
    );
    expect(map.addLayer).toHaveBeenCalledWith(
      expect.objectContaining({ id: JOURNEY_STOPS_LAYER_ID }),
    );
    expect(map.addLayer).toHaveBeenCalledWith(
      expect.objectContaining({ id: SELECTED_CLUSTER_LAYER_ID }),
    );
  });

  test('uses the provided cluster radius over the fallback', () => {
    const map = createMapStub();

    addMapSourcesAndLayers(map as unknown as MapLibreMap, {
      places: places(place('jerusalem', 'high')),
      lines: undefined,
      journey: undefined,
      clusterRadius: 80,
    });

    expect(map.sources.get(PLACES_SOURCE_ID)?.clusterRadius).toBe(80);
  });

  test('hid clusters during a journey and restores them when it clears', () => {
    const map = createMapStub();

    addMapSourcesAndLayers(map as unknown as MapLibreMap, {
      places: places(place('jerusalem', 'high')),
      lines: undefined,
      journey: undefined,
    });

    applyPlaceScope(map as unknown as MapLibreMap, ['jerusalem'], { journeyActive: true });

    expect(map.setLayoutProperty).toHaveBeenCalledWith(
      PLACES_CLUSTER_LAYER_ID,
      'visibility',
      'none',
    );
    expect(map.setLayoutProperty).toHaveBeenCalledWith(
      PLACES_CLUSTER_COUNT_LAYER_ID,
      'visibility',
      'none',
    );
    expect(map.setLayoutProperty).toHaveBeenCalledWith(
      SELECTED_CLUSTER_LAYER_ID,
      'visibility',
      'none',
    );
    expect(map.setLayoutProperty).toHaveBeenCalledWith(
      SELECTED_CLUSTER_LABEL_LAYER_ID,
      'visibility',
      'none',
    );
    expect(map.setLayoutProperty).toHaveBeenCalledWith(
      SELECTED_LAYER_ID,
      'visibility',
      'none',
    );
    expect(map.setFilter).toHaveBeenCalledWith(PLACES_LAYER_ID, [
      'all',
      PLACES_POINT_FILTER,
      ['in', ['get', 'slug'], ['literal', ['jerusalem']]],
    ]);

    applyPlaceScope(map as unknown as MapLibreMap, [], { journeyActive: false });

    expect(map.setLayoutProperty).toHaveBeenCalledWith(
      PLACES_CLUSTER_LAYER_ID,
      'visibility',
      'visible',
    );
    expect(map.setLayoutProperty).toHaveBeenCalledWith(
      PLACES_CLUSTER_COUNT_LAYER_ID,
      'visibility',
      'visible',
    );
    expect(map.setLayoutProperty).toHaveBeenCalledWith(
      SELECTED_CLUSTER_LAYER_ID,
      'visibility',
      'visible',
    );
    expect(map.setLayoutProperty).toHaveBeenCalledWith(
      SELECTED_CLUSTER_LABEL_LAYER_ID,
      'visibility',
      'visible',
    );
    expect(map.setLayoutProperty).toHaveBeenCalledWith(
      SELECTED_LAYER_ID,
      'visibility',
      'visible',
    );
    expect(map.setFilter).toHaveBeenCalledWith(PLACES_LAYER_ID, PLACES_POINT_FILTER);
  });

  test('journey stops carry confidence and active selection for MapLibre', () => {
    const map = createMapStub();
    const journey: JourneyFeature = {
      type: 'Feature',
      id: 'exodus',
      geometry: { type: 'LineString', coordinates: [[35.2137, 31.7683], [12.4964, 41.9028]] },
      properties: {
        id: 'exodus',
        name: 'Exodus',
        eraId: 'genesis-exodus',
        eraName: 'Genesis & Exodus',
        eraOrder: 1,
        order: 3,
        referenceIds: [],
        stops: [
          {
            slug: 'jerusalem', name: 'Jerusalem', order: 0, coordinates: [35.2137, 31.7683],
          },
          {
            slug: 'rome', name: 'Rome', order: 1, coordinates: [12.4964, 41.9028],
          },
        ],
      },
    };

    addMapSourcesAndLayers(map as unknown as MapLibreMap, {
      places: places(place('jerusalem', 'high'), place('rome', 'medium')),
      lines: undefined,
      journey,
      selectedSlug: 'rome',
    });

    const source = map.sources.get(JOURNEY_STOPS_SOURCE_ID) as {
      data: { features: { properties: { confidence: string; selected: number } }[] };
    };

    expect(source.data.features.map((feature) => ({
      confidence: feature.properties.confidence,
      selected: feature.properties.selected,
    }))).toEqual([
      { confidence: 'high', selected: 0 },
      { confidence: 'medium', selected: 1 },
    ]);
  });
});
