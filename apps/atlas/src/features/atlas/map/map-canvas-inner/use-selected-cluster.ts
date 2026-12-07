import type {
  GeoJSONSource,
  Map as MapLibreMap,
  MapGeoJSONFeature,
} from 'maplibre-gl';
import { useTranslations } from 'next-intl';
import { useEffect, useState, type RefObject } from 'react';

import type {
  JourneyFeatureCollection,
  PlaceFeatureCollection,
} from '@/domains/places';

import {
  PLACES_CLUSTER_LAYER_ID,
  PLACES_CLUSTER_MAX_ZOOM,
  PLACES_SOURCE_ID,
} from '../map-config';
import { setBaseCityLabelExclusions, setSelectedClusterData } from './layers';
import { selectJourney } from './journey';
import { useLatestRef } from './use-latest-ref';

type SelectedClusterOptions = {
  mapRef: RefObject<MapLibreMap | null>;
  isMapLoaded: boolean;
  journeys: JourneyFeatureCollection | undefined;
  selectedJourneyId: string | null;
  selectedSlug: string | null;
  places: PlaceFeatureCollection | undefined;
  clusterIndexVersionRef: RefObject<number>;
};

/**
 * Track the rendered cluster containing the selected place, keep its overlay
 * and the ping marker positioned, and restore base labels when it clears.
 */
export function useSelectedCluster({
  mapRef,
  isMapLoaded,
  journeys,
  selectedJourneyId,
  selectedSlug,
  places,
  clusterIndexVersionRef,
}: SelectedClusterOptions) {
  const translate = useTranslations('Atlas');
  const translateRef = useLatestRef(translate);
  const [ping, setPing] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (!isMapLoaded) {
      return;
    }

    const map = mapRef.current;

    if (!map) {
      return;
    }

    const journeyActive = Boolean(selectJourney(journeys, selectedJourneyId));
    const selectedFeature = places?.features.find(
      (feature) => feature.properties.slug === selectedSlug,
    );
    const selectedName = selectedFeature?.properties.name ?? selectedSlug ?? '';
    const rawSelectedCoordinates = selectedFeature?.geometry.coordinates;
    const selectedCoordinates = rawSelectedCoordinates
      && rawSelectedCoordinates.length >= 2
      ? [rawSelectedCoordinates[0]!, rawSelectedCoordinates[1]!] as [number, number]
      : undefined;
    let overlayKey: string | null = null;
    let runId = 0;
    let cancelled = false;

    const updatePing = (coordinates: [number, number] | undefined) => {
      setPing((previous) => {
        if (!coordinates) {
          return previous === null ? previous : null;
        }

        if (
          previous
          && previous[0] === coordinates[0]
          && previous[1] === coordinates[1]
        ) {
          return previous;
        }

        return coordinates;
      });
    };

    setSelectedClusterData(map, null, '');
    setBaseCityLabelExclusions(map, []);

    const clear = () => {
      if (overlayKey !== null) {
        overlayKey = null;
        setSelectedClusterData(map, null, '');
      }

      setBaseCityLabelExclusions(map, []);
      updatePing(selectedCoordinates);
    };

    const sync = () => {
      const current = ++runId;

      if (cancelled) {
        return;
      }

      if (journeyActive || !selectedSlug) {
        clear();
        return;
      }

      const source = map.getSource<GeoJSONSource>(PLACES_SOURCE_ID);

      if (!source || !map.getLayer(PLACES_CLUSTER_LAYER_ID)) {
        clear();
        return;
      }

      const seen = new Set<number>();
      const clusters = map
        .queryRenderedFeatures({ layers: [PLACES_CLUSTER_LAYER_ID] })
        .filter((feature) => {
          const clusterId = feature.properties?.['cluster_id'] as unknown;

          if (typeof clusterId !== 'number' || seen.has(clusterId)) {
            return false;
          }

          seen.add(clusterId);
          return true;
        });

      const clusterVersion = clusterIndexVersionRef.current;

      void (async () => {
        try {
          for (const cluster of clusters) {
            const clusterId = cluster.properties?.['cluster_id'] as number;
            const pointCount = Number(cluster.properties?.['point_count'] ?? 1);
            const leaves = await source.getClusterLeaves(
              clusterId,
              Math.max(pointCount, 1),
              0,
            );

            if (
              cancelled
              || current !== runId
              || clusterVersion !== clusterIndexVersionRef.current
            ) {
              return;
            }

            if (!leaves.some((leaf) => leaf.properties?.['slug'] === selectedSlug)) {
              continue;
            }

            const label = translateRef.current('selectedClusterLabel', {
              name: selectedName,
            });
            const key = `${clusterId}:${label}`;
            const clusterCoordinates = cluster.geometry?.coordinates;
            const clusterNames = leaves
              .map((leaf) => leaf.properties?.['name'])
              .filter((name): name is string => typeof name === 'string');

            setBaseCityLabelExclusions(map, clusterNames);

            if (
              Array.isArray(clusterCoordinates)
              && typeof clusterCoordinates[0] === 'number'
              && typeof clusterCoordinates[1] === 'number'
            ) {
              updatePing([clusterCoordinates[0], clusterCoordinates[1]]);
            }

            if (key !== overlayKey) {
              overlayKey = key;
              setSelectedClusterData(map, cluster, label);
            }

            return;
          }

          if (!cancelled && current === runId) {
            clear();
          }
        }
        catch {
          if (
            !cancelled
            && current === runId
            && clusterVersion === clusterIndexVersionRef.current
          ) {
            clear();
          }
        }
      })();
    };

    const fastSyncOnZoom = () => {
      if (journeyActive || !selectedSlug || !selectedCoordinates) {
        return;
      }

      if (map.getZoom() > PLACES_CLUSTER_MAX_ZOOM) {
        setSelectedClusterData(map, null, '');
        updatePing(selectedCoordinates);
        return;
      }

      const point = map.project(selectedCoordinates);
      const nearby = map.queryRenderedFeatures(
        [
          [point.x - 64, point.y - 64],
          [point.x + 64, point.y + 64],
        ],
        { layers: [PLACES_CLUSTER_LAYER_ID] },
      );

      let nearest: MapGeoJSONFeature | undefined;
      let nearestDistance = Number.POSITIVE_INFINITY;

      for (const feature of nearby) {
        const coordinates = (feature.geometry as { coordinates?: unknown } | undefined)
          ?.coordinates;

        if (!Array.isArray(coordinates)) {
          continue;
        }

        const projected = map.project([
          coordinates[0] as number,
          coordinates[1] as number,
        ]);
        const distance = Math.hypot(projected.x - point.x, projected.y - point.y);

        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = feature;
        }
      }

      if (nearest) {
        const label = translateRef.current('selectedClusterLabel', {
          name: selectedName,
        });
        const clusterCoordinates = nearest.geometry?.coordinates;

        setSelectedClusterData(map, nearest, label);

        if (
          Array.isArray(clusterCoordinates)
          && typeof clusterCoordinates[0] === 'number'
          && typeof clusterCoordinates[1] === 'number'
        ) {
          updatePing([clusterCoordinates[0], clusterCoordinates[1]]);
        }
        return;
      }

      setSelectedClusterData(map, null, '');
      updatePing(selectedCoordinates);
    };

    sync();

    map.on('zoom', fastSyncOnZoom);
    map.on('moveend', sync);
    map.on('idle', sync);

    return () => {
      cancelled = true;
      runId += 1;
      map.off('zoom', fastSyncOnZoom);
      map.off('moveend', sync);
      map.off('idle', sync);
      setBaseCityLabelExclusions(map, []);
    };
  }, [
    clusterIndexVersionRef,
    isMapLoaded,
    journeys,
    mapRef,
    places,
    selectedJourneyId,
    selectedSlug,
    translateRef,
  ]);

  return ping;
}
