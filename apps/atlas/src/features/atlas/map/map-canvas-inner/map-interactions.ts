import type {
  GeoJSONSource,
  Map as MapLibreMap,
  MapLayerMouseEvent,
} from 'maplibre-gl';
import type { RefObject } from 'react';

import {
  JOURNEY_STOPS_LABEL_LAYER_ID,
  JOURNEY_STOPS_LAYER_ID,
  PLACES_CLUSTER_COUNT_LAYER_ID,
  PLACES_CLUSTER_LAYER_ID,
  PLACES_LAYER_ID,
  PLACES_SOURCE_ID,
} from '../map-config';
import { samePointSlugs } from './same-point';

type MapInteractionOptions = {
  onSelectPlaceRef: RefObject<(slug: string) => void>;
  onSelectPointGroupRef: RefObject<(slugs: string[]) => void>;
  clusterIndexVersionRef: RefObject<number>;
};

/** Bind place, journey-stop, and cluster pointer handlers to a map. */
export function bindMapInteractions(
  map: MapLibreMap,
  {
    onSelectPlaceRef,
    onSelectPointGroupRef,
    clusterIndexVersionRef,
  }: MapInteractionOptions,
) {
  const handleClick = (event: MapLayerMouseEvent) => {
    const clicked = event.features?.[0];
    const slug = clicked?.properties?.['slug'] as unknown;

    if (clicked?.layer?.id === PLACES_LAYER_ID) {
      const candidates = [
        ...(event.features ?? []),
        ...map.queryRenderedFeatures(event.point, { layers: [PLACES_LAYER_ID] }),
      ];
      const groupSlugs = samePointSlugs(candidates);

      if (groupSlugs.length > 1) {
        onSelectPointGroupRef.current(groupSlugs);
        return;
      }
    }

    if (typeof slug === 'string') {
      onSelectPlaceRef.current(slug);
    }
  };

  const handleClusterClick = (event: MapLayerMouseEvent) => {
    const feature = event.features?.[0];
    const clusterId = feature?.properties?.['cluster_id'] as unknown;
    const pointCount = Number(feature?.properties?.['point_count']);

    const coordinates = (
      feature?.geometry as { coordinates?: unknown } | undefined
    )?.coordinates;

    if (typeof clusterId !== 'number' || !Array.isArray(coordinates)) {
      return;
    }

    const [lng, lat] = coordinates;

    if (typeof lng !== 'number' || typeof lat !== 'number') {
      return;
    }

    const source = map.getSource<GeoJSONSource>(PLACES_SOURCE_ID);

    if (!source) {
      return;
    }

    const clusterVersion = clusterIndexVersionRef.current;

    void (async () => {
      try {
        if (Number.isFinite(pointCount) && pointCount > 0) {
          const leaves = await source.getClusterLeaves(clusterId, pointCount, 0);

          if (clusterVersion !== clusterIndexVersionRef.current) {
            return;
          }

          const slugs = samePointSlugs(leaves, { requireAll: true });

          if (slugs.length > 1) {
            onSelectPointGroupRef.current(slugs);
            return;
          }
        }

        const zoom = await source.getClusterExpansionZoom(clusterId);

        if (clusterVersion !== clusterIndexVersionRef.current) {
          return;
        }

        map.easeTo({ center: [lng, lat], zoom });
      }
      catch {
        // Radius/data edits rebuild the cluster index and invalidate old ids.
      }
    })();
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

  for (const layerId of [
    PLACES_CLUSTER_LAYER_ID,
    PLACES_CLUSTER_COUNT_LAYER_ID,
  ]) {
    map.on('click', layerId, handleClusterClick);
    map.on('mouseenter', layerId, handleMouseEnter);
    map.on('mouseleave', layerId, handleMouseLeave);
  }
}
