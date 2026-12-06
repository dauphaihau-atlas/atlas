'use client';

import 'maplibre-gl/dist/maplibre-gl.css';

import {
  Map as MapLibreMap,
  NavigationControl,
  ScaleControl,
  setWorkerUrl,
  type GeoJSONSource,
  type MapGeoJSONFeature,
  type MapLayerMouseEvent,
} from 'maplibre-gl';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { cn } from '@shared/lib/utils';

import {
  INITIAL_VIEW,
  JOURNEY_FIT_MAX_ZOOM,
  JOURNEY_SOURCE_ID,
  JOURNEY_STOPS_LABEL_LAYER_ID,
  JOURNEY_STOPS_LAYER_ID,
  JOURNEY_STOPS_SOURCE_ID,
  LINES_SOURCE_ID,
  MAP_STYLE_URL,
  MAP_WORKER_URL,
  PLACES_CLUSTER_COUNT_LAYER_ID,
  PLACES_CLUSTER_LAYER_ID,
  PLACES_CLUSTER_MAX_ZOOM,
  PLACES_LAYER_ID,
  PLACES_SOURCE_ID,
  SELECTED_LAYER_ID,
  SELECTED_SOURCE_ID,
  placesClusterRadiusAtZoom,
} from '../map-config';
import { EMPTY_LINES, EMPTY_ROUTE } from './constants';
import {
  buildStops,
  journeyFitPadding,
  journeyStopSlugs,
  routeBounds,
  selectJourney,
} from './journey';
import {
  addMapSourcesAndLayers,
  applyPlaceScope,
  selectedPlaceFilter,
  setBaseCityLabelExclusions,
  setSelectedClusterData,
  toMapPlaces,
  toSelectedPlaceData,
} from './layers';
import type { MapCanvasProps } from './types';
import { samePointSlugs } from './same-point';

setWorkerUrl(MAP_WORKER_URL);

function fitJourney(
  map: MapLibreMap,
  bounds: [[number, number], [number, number]],
) {
  const container = map.getContainer();
  const compact = window.matchMedia('(max-width: 1023px)').matches;

  map.fitBounds(bounds, {
    padding: journeyFitPadding(
      {
        height: container.clientHeight,
        viewportHeight: window.innerHeight,
      },
      compact,
    ),
    maxZoom: JOURNEY_FIT_MAX_ZOOM,
  });
}

export default function MapCanvasInner({
  places,
  lines,
  journeys,
  selectedSlug,
  selectedJourneyId,
  activePointSlugs,
  onSelectPlace,
  onSelectPointGroup,
  className,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const placesRef = useRef(places);
  const linesRef = useRef(lines);
  const journeysRef = useRef(journeys);
  const onSelectPlaceRef = useRef(onSelectPlace);
  const onSelectPointGroupRef = useRef(onSelectPointGroup);
  const selectedJourneyIdRef = useRef(selectedJourneyId);
  const selectedSlugRef = useRef(selectedSlug);
  const activePointSlugsRef = useRef(activePointSlugs);
  const clusterIndexVersionRef = useRef(0);
  const lastFlownSlugRef = useRef<string | null>(null);
  const lastFittedJourneyRef = useRef<string | null>(null);
  const [ping, setPing] = useState<[number, number] | null>(null);
  const pingRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const map = mapRef.current;
    const element = pingRef.current;

    if (!map || !ping || !element) {
      return;
    }

    const reposition = () => {
      const point = map.project(ping);
      element.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%)`;
    };

    reposition();
    map.on('move', reposition);
    map.on('zoom', reposition);
    map.on('resize', reposition);
    map.on('load', reposition);

    return () => {
      map.off('move', reposition);
      map.off('zoom', reposition);
      map.off('resize', reposition);
      map.off('load', reposition);
    };
  }, [ping]);
  const translate = useTranslations('Atlas');
  const translateRef = useRef(translate);

  useEffect(() => {
    translateRef.current = translate;
  }, [translate]);

  useEffect(() => {
    onSelectPlaceRef.current = onSelectPlace;
  }, [onSelectPlace]);

  useEffect(() => {
    onSelectPointGroupRef.current = onSelectPointGroup;
  }, [onSelectPointGroup]);

  useEffect(() => {
    selectedSlugRef.current = selectedSlug;
  }, [selectedSlug]);

  useEffect(() => {
    placesRef.current = places;
    activePointSlugsRef.current = activePointSlugs;

    const source = mapRef.current?.getSource<GeoJSONSource>(PLACES_SOURCE_ID);

    if (source) {
      clusterIndexVersionRef.current += 1;
      source.setData(toMapPlaces(places, selectedSlug, activePointSlugs));
    }
  }, [activePointSlugs, places, selectedSlug]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const map = new MapLibreMap({
      container,
      style: MAP_STYLE_URL,
      center: [...INITIAL_VIEW.center],
      zoom: INITIAL_VIEW.zoom,
      minZoom: INITIAL_VIEW.minZoom,
      maxZoom: INITIAL_VIEW.maxZoom,
      maxBounds: INITIAL_VIEW.maxBounds,
    });

    mapRef.current = map;


    map.addControl(new NavigationControl(), 'top-right');
    map.addControl(new ScaleControl({ unit: 'metric' }), 'bottom-left');

    let appliedClusterRadius = placesClusterRadiusAtZoom(map.getZoom());
    const syncClusterRadius = () => {
      const source = map.getSource<GeoJSONSource>(PLACES_SOURCE_ID);

      if (!source) {
        return;
      }

      const nextRadius = placesClusterRadiusAtZoom(map.getZoom());

      if (nextRadius === appliedClusterRadius) {
        return;
      }

      appliedClusterRadius = nextRadius;
      clusterIndexVersionRef.current += 1;
      void source.setClusterOptions({
        cluster: true,
        clusterRadius: nextRadius,
        clusterMaxZoom: PLACES_CLUSTER_MAX_ZOOM,
      });
    };

    map.on('zoomend', syncClusterRadius);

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
            const leaves = await source.getClusterLeaves(
              clusterId,
              pointCount,
              0,
            );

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

    map.on('load', () => {
      const journey = selectJourney(journeysRef.current, selectedJourneyIdRef.current);
      const clusterRadius = placesClusterRadiusAtZoom(map.getZoom());
      appliedClusterRadius = clusterRadius;

      addMapSourcesAndLayers(map, {
        places: placesRef.current,
        lines: linesRef.current,
        journey,
        selectedSlug: selectedSlugRef.current,
        activePointSlugs: activePointSlugsRef.current,
        clusterRadius,
      });
      applyPlaceScope(map, journeyStopSlugs(journey), {
        journeyActive: Boolean(journey),
      });
    });

    const resizeObserver = new ResizeObserver(() => {
      if (mapRef.current === map) {
        map.resize();
      }
    });

    resizeObserver.observe(container);

    return () => {
      map.off('zoomend', syncClusterRadius);
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      lastFlownSlugRef.current = null;
      lastFittedJourneyRef.current = null;

    };
  }, []);

  useEffect(() => {
    linesRef.current = lines;

    mapRef.current
      ?.getSource<GeoJSONSource>(LINES_SOURCE_ID)
      ?.setData(lines ?? EMPTY_LINES);
  }, [lines]);

  useEffect(() => {
    journeysRef.current = journeys;
    selectedJourneyIdRef.current = selectedJourneyId;

    const map = mapRef.current;
    const feature = selectJourney(journeys, selectedJourneyId);

    if (!map) {
      return;
    }

    const bounds = routeBounds(feature);
    const shouldFit = Boolean(
      selectedJourneyId
      && bounds
      && lastFittedJourneyRef.current !== selectedJourneyId,
    );
    const shouldResetCamera = Boolean(!selectedJourneyId && lastFittedJourneyRef.current);

    const apply = () => {
      map.getSource<GeoJSONSource>(JOURNEY_SOURCE_ID)?.setData(
        feature ? { type: 'FeatureCollection', features: [feature] } : EMPTY_ROUTE,
      );
      map.getSource<GeoJSONSource>(JOURNEY_STOPS_SOURCE_ID)?.setData(
        buildStops(feature, placesRef.current, selectedSlugRef.current),
      );
    };

    const fit = () => {
      if (shouldFit && bounds) {
        fitJourney(map, bounds);
        lastFittedJourneyRef.current = selectedJourneyId;
        return;
      }

      if (shouldResetCamera) {
        map.easeTo({
          center: INITIAL_VIEW.center,
          zoom: INITIAL_VIEW.zoom,
        });
        lastFittedJourneyRef.current = null;
      }
    };

    if (map.getSource(JOURNEY_SOURCE_ID)) {
      apply();
      fit();

      return;
    }

    const handleLoad = () => {
      apply();
      fit();
    };

    map.once('load', handleLoad);

    return () => {
      map.off('load', handleLoad);
    };
  }, [journeys, places, selectedJourneyId, selectedSlug]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map) {
      return;
    }

    const slugs = journeyStopSlugs(selectJourney(journeys, selectedJourneyId));
    const journeyActive = Boolean(selectJourney(journeys, selectedJourneyId));

    if (map.getLayer(PLACES_LAYER_ID)) {
      applyPlaceScope(map, slugs, { journeyActive });
      return;
    }

    const handleLoad = () => applyPlaceScope(map, slugs, { journeyActive });

    map.once('load', handleLoad);

    return () => {
      map.off('load', handleLoad);
    };
  }, [journeys, selectedJourneyId]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map) {
      return;
    }

    const scopeSlugs = journeyStopSlugs(selectJourney(journeys, selectedJourneyId));

    const applySelection = () => {
      if (!map.getLayer(SELECTED_LAYER_ID)) {
        return;
      }

      map.getSource<GeoJSONSource>(SELECTED_SOURCE_ID)?.setData(
        toSelectedPlaceData(placesRef.current, selectedSlug),
      );
      map.setFilter(SELECTED_LAYER_ID, selectedPlaceFilter(selectedSlug, scopeSlugs));

      if (!selectedSlug) {
        lastFlownSlugRef.current = null;
        return;
      }

      // A selected journey owns the viewport: the route fit must stay visible,
      // including while the guide steps through stops.
      if (selectedJourneyId) {
        lastFlownSlugRef.current = selectedSlug;
        return;
      }

      if (lastFlownSlugRef.current === selectedSlug) {
        return;
      }

      const feature = placesRef.current?.features.find(
        (item) => item.properties.slug === selectedSlug,
      );

      if (!feature) {
        return;
      }

      const [lng, lat] = feature.geometry.coordinates;

      if (typeof lng !== 'number' || typeof lat !== 'number') {
        return;
      }

      map.flyTo({
        center: [lng, lat],
        zoom: Math.max(map.getZoom(), 7),
      });
      lastFlownSlugRef.current = selectedSlug;
    };

    if (map.getLayer(SELECTED_LAYER_ID)) {
      applySelection();
      return;
    }

    map.once('load', applySelection);

    return () => {
      map.off('load', applySelection);
    };
  }, [journeys, places, selectedJourneyId, selectedSlug]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map) {
      return;
    }

    const journeyActive = Boolean(selectJourney(journeys, selectedJourneyId));
    const selectedFeature = placesRef.current?.features.find(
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

    if (map.getLayer(PLACES_CLUSTER_LAYER_ID)) {
      sync();
    }
    else {
      map.once('load', sync);
    }

    map.on('zoom', fastSyncOnZoom);
    map.on('moveend', sync);
    map.on('idle', sync);

    return () => {
      cancelled = true;
      runId += 1;
      map.off('zoom', fastSyncOnZoom);
      map.off('moveend', sync);
      map.off('idle', sync);
      map.off('load', sync);
      setBaseCityLabelExclusions(map, []);
    };
  }, [journeys, places, selectedJourneyId, selectedSlug]);

  return (
    <div className={cn('relative h-full w-full', className)}>
      <div ref={containerRef} className="h-full w-full" />
      {ping
        ? (
          <div
            ref={pingRef}
            data-testid="selected-ping"
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 z-10 size-2"
          >
            <span className="absolute -inset-3 rounded-full bg-foreground/25 motion-safe:animate-ping" />
          </div>
        )
        : null}
    </div>
  );
}
