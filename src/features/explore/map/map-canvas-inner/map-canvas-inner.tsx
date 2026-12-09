'use client';

import 'maplibre-gl/dist/maplibre-gl.css';

import { useLocale } from 'next-intl';
import { useRef } from 'react';

import { cn } from '@/shared/lib/utils';

import { SelectedPing } from './selected-ping';
import type { MapCanvasProps } from './types';
import { useClusterLabelVisibility } from './use-cluster-label-visibility';
import { useJourneyLayer } from './use-journey-layer';
import { useLinesSource } from './use-lines-source';
import { useMapInstance } from './use-map-instance';
import { usePlaceScope } from './use-place-scope';
import { usePlaceSource } from './use-place-source';
import { useSelectedCluster } from './use-selected-cluster';
import { useSelectedPlace } from './use-selected-place';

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
  const locale = useLocale();
  const {
    mapRef,
    isMapLoaded,
    clusterIndexVersionRef,
    appliedPlacesRef,
  } = useMapInstance({
    containerRef,
    places,
    lines,
    journeys,
    selectedSlug,
    selectedJourneyId,
    activePointSlugs,
    onSelectPlace,
    onSelectPointGroup,
    locale,
  });

  usePlaceSource({
    mapRef,
    isMapLoaded,
    places,
    activePointSlugs,
    clusterIndexVersionRef,
    appliedPlacesRef,
  });

  useLinesSource({ mapRef, isMapLoaded, lines });

  useClusterLabelVisibility({ mapRef, isMapLoaded, places });

  useJourneyLayer({
    mapRef,
    isMapLoaded,
    journeys,
    selectedJourneyId,
    selectedSlug,
    places,
  });

  usePlaceScope({
    mapRef,
    isMapLoaded,
    journeys,
    selectedJourneyId,
  });

  useSelectedPlace({
    mapRef,
    isMapLoaded,
    journeys,
    selectedJourneyId,
    selectedSlug,
    places,
  });

  const ping = useSelectedCluster({
    mapRef,
    isMapLoaded,
    journeys,
    selectedJourneyId,
    selectedSlug,
    places,
    clusterIndexVersionRef,
  });

  return (
    <div
      className={cn('relative isolate h-full w-full overflow-hidden', className)}
      data-map-ready={isMapLoaded ? 'true' : 'false'}
    >
      <div ref={containerRef} className="h-full w-full" />
      <SelectedPing mapRef={mapRef} coordinates={ping} />
    </div>
  );
}
