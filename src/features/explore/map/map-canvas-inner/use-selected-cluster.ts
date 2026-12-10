import type {
  GeoJSONSource,
  Map as MapLibreMap,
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
    let verifiedClusterId: number | null = null;
    let lastClusterKey = '';
    let seenClusterVersion: number | null = null;
    let resyncScheduled = false;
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
      overlayKey = null;
      verifiedClusterId = null;
      setSelectedClusterData(map, null, '');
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

      const clusterVersion = clusterIndexVersionRef.current;

      if (seenClusterVersion === null) {
        seenClusterVersion = clusterVersion;
      }
      else if (clusterVersion !== seenClusterVersion) {
        // The cluster index was rebuilt (radius band change or data edit) and
        // rendered tiles can still show the previous generation, which would
        // make the membership check clear the overlay in error. Keep the
        // current overlay and re-verify once the reloaded tiles render.
        seenClusterVersion = clusterVersion;
        scheduleResyncOnIdle();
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

            verifiedClusterId = clusterId;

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

    /** Re-verify once a pending index rebuild has rendered, not mid-reload. */
    const scheduleResyncOnIdle = () => {
      if (resyncScheduled || cancelled) {
        return;
      }

      resyncScheduled = true;
      map.once('idle', () => {
        resyncScheduled = false;
        if (!cancelled) {
          sync();
        }
      });
    };

    /**
     * Zooming must never promote a cluster the selected place has not been
     * verified to belong to. The overlay and ping re-project on their own
     * during zoom, so the fast path only keeps or drops the last cluster that
     * passed the membership check in {@link sync}. When that cluster is gone
     * (it broke apart or absorbed neighbours) the membership check re-runs on
     * the spot, so the overlay hands over the frame the clusters change
     * instead of waiting for moveend/idle.
     */
    const fastSyncOnZoom = () => {
      if (journeyActive || !selectedSlug || !selectedCoordinates) {
        return;
      }

      if (map.getZoom() > PLACES_CLUSTER_MAX_ZOOM) {
        clear();
        return;
      }

      if (clusterIndexVersionRef.current !== seenClusterVersion) {
        // A rebuild is pending; rendered tiles and getClusterLeaves may belong
        // to different generations, so hand the decision to sync, which defers
        // to the reloaded tiles instead of clearing in error.
        sync();
        return;
      }

      const rendered = map.queryRenderedFeatures({
        layers: [PLACES_CLUSTER_LAYER_ID],
      });
      const clusterKey = rendered
        .map((feature) => String(feature.properties?.['cluster_id']))
        .sort()
        .join(',');
      const clustersChanged = clusterKey !== lastClusterKey;
      lastClusterKey = clusterKey;

      if (verifiedClusterId !== null) {
        const stillClustered = rendered.some(
          (feature) => feature.properties?.['cluster_id'] === verifiedClusterId,
        );

        if (stillClustered) {
          return;
        }

        clear();
      }

      if (clustersChanged) {
        sync();
      }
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
