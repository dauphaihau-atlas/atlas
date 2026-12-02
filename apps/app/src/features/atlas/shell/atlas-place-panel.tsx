'use client';

import { MapPin, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@shared/lib/utils';

import type { PlaceConfidence, PlaceFeature } from '@/domains/places';

type AtlasPlacePanelProps = {
  place: PlaceFeature | undefined;
  isLoading: boolean;
  onClose: () => void;
  className?: string;
};

const confidenceClassName: Record<PlaceConfidence, string> = {
  high: 'border-[#D7B77B]/60 bg-[#D7B77B]/15 text-foreground',
  medium: 'border-border bg-muted text-foreground',
  low: 'border-border bg-transparent text-muted-foreground',
  uncertain: 'border-dashed border-border bg-transparent text-muted-foreground',
};

function formatCoordinates(coordinates: number[]) {
  const [longitude = 0, latitude = 0] = coordinates;

  return `${longitude.toFixed(4)}, ${latitude.toFixed(4)}`;
}

export function AtlasPlacePanel({
  place,
  isLoading,
  onClose,
  className,
}: AtlasPlacePanelProps) {
  const translate = useTranslations('Panel');
  const identification = place?.properties.identification;

  return (
    <div className={cn('flex h-full min-h-0 flex-col bg-card', className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold text-foreground">{translate('title')}</h2>
        {place
          ? (
            <button
              type="button"
              onClick={onClose}
              aria-label={translate('close')}
              className="inline-flex size-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X aria-hidden className="size-4" />
            </button>
          )
          : null}
      </div>

      {place
        ? (
          <div className="flex-1 space-y-5 overflow-y-auto p-4">
            <div className="space-y-2">
              <h3 className="text-xl font-semibold tracking-tight text-foreground">
                {place.properties.name}
              </h3>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                  {translate(`category.${place.properties.category}`)}
                </span>
                <span
                  className={cn(
                    'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
                    confidenceClassName[place.properties.identification.confidence],
                  )}
                >
                  {translate(`confidence.${place.properties.identification.confidence}`)}
                </span>
              </div>
              {identification && identification.status !== 'identified'
                ? (
                  <p className="text-xs text-muted-foreground">
                    {translate(`status.${identification.status}`)}
                  </p>
                )
                : null}
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {translate('coordinates')}
              </p>
              <p className="font-mono text-sm text-foreground">
                {formatCoordinates(place.geometry.coordinates)}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-sm leading-6 text-muted-foreground">
                {translate('detailsNext')}
              </p>
              <p className="text-xs leading-5 text-muted-foreground">
                {translate('illustrative')}
              </p>
            </div>
          </div>
        )
        : isLoading
          ? (
            <div aria-busy="true" className="space-y-3 p-4">
              <div className="h-6 w-2/3 animate-pulse rounded-md bg-muted" />
              <div className="h-4 w-1/3 animate-pulse rounded-md bg-muted" />
            </div>
          )
          : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <MapPin aria-hidden className="size-5" />
              </span>
              <div className="space-y-1.5">
                <p className="text-sm font-medium text-foreground">
                  {translate('emptyTitle')}
                </p>
                <p className="text-sm leading-6 text-muted-foreground">
                  {translate('emptyDescription')}
                </p>
              </div>
            </div>
          )}
    </div>
  );
}
