'use client';

import dynamic from 'next/dynamic';

import { Skeleton } from '@/shared/components/ui/skeleton';

import type { MapCanvasProps } from './map-canvas-inner';

const MapCanvasInner = dynamic(() => import('./map-canvas-inner'), {
  ssr: false,
  loading: () => <Skeleton aria-hidden className="h-full w-full rounded-none" />,
});

export function MapCanvas(props: MapCanvasProps) {
  return <MapCanvasInner {...props} />;
}

export type { MapCanvasProps };
