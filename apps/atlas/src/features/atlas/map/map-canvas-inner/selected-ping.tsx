'use client';

import type { Map as MapLibreMap } from 'maplibre-gl';
import { useEffect, useRef, type RefObject } from 'react';

type SelectedPingProps = {
  mapRef: RefObject<MapLibreMap | null>;
  coordinates: [number, number] | null;
};

/** The animated marker shown over the selected place or its cluster. */
export function SelectedPing({ mapRef, coordinates }: SelectedPingProps) {
  const elementRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const map = mapRef.current;
    const element = elementRef.current;

    if (!map || !coordinates || !element) {
      return;
    }

    const reposition = () => {
      const point = map.project(coordinates);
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
  }, [coordinates, mapRef]);

  if (!coordinates) {
    return null;
  }

  return (
    <div
      ref={elementRef}
      data-testid="selected-ping"
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-10 size-2"
    >
      <span className="absolute -inset-3 rounded-full bg-foreground/25 motion-safe:animate-ping" />
    </div>
  );
}
