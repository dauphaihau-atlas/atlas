import type { Map as MapLibreMap } from 'maplibre-gl';
import { useEffect, type RefObject } from 'react';

import type { PlaceFeatureCollection } from '@/domains/places';

import {
  PLACES_CLUSTER_LAYER_ID,
  PLACES_SOURCE_ID,
  clusterRadiusForCount,
} from '../map-config';
import { labelRect, rectIntersectsCircle, type ScreenPoint } from './cluster-label-collision';

/** Extra clearance around a cluster badge so labels never graze its stroke. */
const LABEL_CLUSTER_PADDING = 6;

type ClusterCircle = ScreenPoint & { radius: number };

/**
 * Hide place labels whose text box overlaps a rendered cluster badge, and
 * restore them when the cluster splits or moves away. Label paint reads the
 * per-feature `clusterHidden` state, so the map only re-renders where needed.
 */
export function useClusterLabelVisibility({
  mapRef,
  isMapLoaded,
  places,
}: {
  mapRef: RefObject<MapLibreMap | null>;
  isMapLoaded: boolean;
  places: PlaceFeatureCollection | undefined;
}) {
  useEffect(() => {
    if (!isMapLoaded) {
      return;
    }

    const map = mapRef.current;

    if (!map) {
      return;
    }

    const hiddenSlugs = new Set<string>();
    let frame: number | null = null;
    let cancelled = false;

    const setHidden = (slug: string, hidden: boolean) => {
      map.setFeatureState(
        { source: PLACES_SOURCE_ID, id: slug },
        { clusterHidden: hidden },
      );
    };

    const resetHidden = () => {
      for (const slug of hiddenSlugs) {
        setHidden(slug, false);
      }

      hiddenSlugs.clear();
    };

    const collectClusterCircles = (): ClusterCircle[] => {
      if (!map.getLayer(PLACES_CLUSTER_LAYER_ID)) {
        return [];
      }

      const seen = new Set<number>();
      const circles: ClusterCircle[] = [];

      for (const feature of map.queryRenderedFeatures({
        layers: [PLACES_CLUSTER_LAYER_ID],
      })) {
        const clusterId = feature.properties?.['cluster_id'] as unknown;

        if (typeof clusterId !== 'number' || seen.has(clusterId)) {
          continue;
        }

        seen.add(clusterId);

        const coordinates = (feature.geometry as { coordinates?: unknown } | undefined)
          ?.coordinates;

        if (
          !Array.isArray(coordinates)
          || typeof coordinates[0] !== 'number'
          || typeof coordinates[1] !== 'number'
        ) {
          continue;
        }

        const center = map.project([coordinates[0], coordinates[1]]);
        const pointCount = Number(feature.properties?.['point_count'] ?? 1);
        circles.push({
          x: center.x,
          y: center.y,
          radius: clusterRadiusForCount(pointCount) + LABEL_CLUSTER_PADDING,
        });
      }

      return circles;
    };

    const sync = () => {
      if (cancelled) {
        return;
      }

      const circles = collectClusterCircles();

      if (circles.length === 0) {
        resetHidden();
        return;
      }

      const bounds = map.getBounds();
      const zoom = map.getZoom();
      const nextHidden = new Set<string>();

      for (const feature of places?.features ?? []) {
        const { slug, name } = feature.properties;
        const coordinates = feature.geometry.coordinates;

        if (
          !slug
          || typeof coordinates[0] !== 'number'
          || typeof coordinates[1] !== 'number'
        ) {
          continue;
        }

        if (!bounds.contains([coordinates[0], coordinates[1]])) {
          continue;
        }

        const anchor = map.project([coordinates[0], coordinates[1]]);
        const rect = labelRect(anchor, name, zoom);

        if (circles.some((circle) => rectIntersectsCircle(rect, circle, circle.radius))) {
          nextHidden.add(slug);
        }
      }

      for (const slug of hiddenSlugs) {
        if (!nextHidden.has(slug)) {
          setHidden(slug, false);
          hiddenSlugs.delete(slug);
        }
      }

      for (const slug of nextHidden) {
        if (!hiddenSlugs.has(slug)) {
          setHidden(slug, true);
          hiddenSlugs.add(slug);
        }
      }
    };

    const scheduleSync = () => {
      if (cancelled || frame !== null) {
        return;
      }

      frame = requestAnimationFrame(() => {
        frame = null;
        sync();
      });
    };

    sync();

    map.on('movestart', resetHidden);
    map.on('zoomstart', resetHidden);
    map.on('moveend', scheduleSync);
    map.on('zoomend', scheduleSync);
    map.on('idle', scheduleSync);

    return () => {
      cancelled = true;

      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }

      map.off('movestart', resetHidden);
      map.off('zoomstart', resetHidden);
      map.off('moveend', scheduleSync);
      map.off('zoomend', scheduleSync);
      map.off('idle', scheduleSync);

      try {
        resetHidden();
      }
      catch {
        // The map (and its style) may already be removed during teardown.
      }
    };
  }, [isMapLoaded, mapRef, places]);
}
