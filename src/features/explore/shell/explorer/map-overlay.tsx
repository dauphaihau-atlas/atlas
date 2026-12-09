'use client';

import { useTranslations } from 'next-intl';

import type { AtlasFilters, Book } from '@/domains/places';
import { ActiveFilterChips } from '@/features/explore/shell/filters';

import { MapKey } from '../map-key';

type MapOverlayProps = {
  journeyStopCount: number | undefined;
  placeCount: number;
  placesAvailable: boolean;
  isLoading: boolean;
  isError: boolean;
  filters: AtlasFilters;
  books: readonly Book[] | undefined;
  journeySelected: boolean;
  onShowPlaceList: () => void;
  onApplyFilters: (filters: AtlasFilters) => void;
  onResetFilters: () => void;
};

const statusClassName =
  'rounded-full border border-border bg-card/90 px-3 py-1 text-xs text-muted-foreground shadow-sm backdrop-blur';

export function MapOverlay({
  journeyStopCount,
  placeCount,
  placesAvailable,
  isLoading,
  isError,
  filters,
  books,
  journeySelected,
  onShowPlaceList,
  onApplyFilters,
  onResetFilters,
}: MapOverlayProps) {
  const translate = useTranslations('Atlas');

  return (
    <>
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex max-w-[calc(100%-1.5rem)] flex-wrap items-center gap-2">
        {journeyStopCount !== undefined
          ? (
            <span data-testid="map-count" className="inline-flex h-8 items-center rounded-full py-0 border border-border bg-card/90 px-4 text-xs font-medium text-foreground shadow-sm backdrop-blur">
              {translate('journeyStopsCount', { count: journeyStopCount })}
            </span>
          )
          : placesAvailable
            ? (
              <button
                type="button"
                data-testid="map-count"
                onClick={onShowPlaceList}
                aria-label={translate('showPlaceList')}
                className="pointer-events-auto inline-flex h-8 items-center rounded-full border border-border bg-card/90 px-4 text-xs font-medium text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {translate('placesCount', { count: placeCount })}
              </button>
            )
            : null}

        <div className="pointer-events-auto max-w-full">
          <ActiveFilterChips
            filters={filters}
            books={books}
            onChange={onApplyFilters}
            onReset={onResetFilters}
          />
        </div>
      </div>

      <MapKey journeySelected={journeySelected} />

      {isLoading
        ? (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-3">
            <span
              role="status"
              className={`${statusClassName} animate-[fade-in_200ms_ease-out_250ms_both]`}
            >
              {translate('loadingPlaces')}
            </span>
          </div>
        )
        : null}

      {isError
        ? (
          <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex justify-center px-3">
            <span role="alert" className={statusClassName}>
              {translate('placesLoadError')}
            </span>
          </div>
        )
        : null}
    </>
  );
}
