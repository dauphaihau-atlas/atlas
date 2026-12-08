'use client';

import dynamic from 'next/dynamic';

import type { MapCanvasProps } from './map-canvas-inner';

const MapCanvasInner = dynamic(() => import('./map-canvas-inner'), {
  ssr: false,
  loading: () => <div aria-hidden className="h-full w-full animate-pulse bg-muted" />,
});

export function MapCanvas(props: MapCanvasProps) {
  return <MapCanvasInner {...props} />;
}

export type { MapCanvasProps };
