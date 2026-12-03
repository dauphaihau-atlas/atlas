'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';

import {
  findSelectedPlace,
  useJourneys,
  useLines,
  usePendingPlaces,
  usePlaces,
  type PlaceLocale,
  type PlaceSearchResult,
} from '@/domains/places';
import { MapCanvas } from '@/features/atlas/map';
import { routing } from '@/i18n/routing';

import { Header } from './header/header';
import { PlacePanel } from './place-panel';

function ShellFallback() {
  const translate = useTranslations('Atlas');

  return (
    <div className="flex h-svh items-center justify-center bg-background">
      <span role="status" className="text-sm text-muted-foreground">
        {translate('loadingPlaces')}
      </span>
    </div>
  );
}

type ParamChanges = {
  place?: string | null;
  journey?: string | null;
};

// Module scope, so a client-side locale switch does not count as a new load.
let hasSelectedInitialPlace = false;

function ShellContent() {
  const translate = useTranslations('Atlas');
  const localeValue = useLocale();
  const locale = (
    routing.locales.some((value) => value === localeValue)
      ? localeValue
      : routing.defaultLocale
  ) as PlaceLocale;
  const placesQuery = usePlaces(locale);
  const pendingQuery = usePendingPlaces(locale);
  const journeysQuery = useJourneys(locale);
  const linesQuery = useLines(locale);
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const selectedSlug = params.get('place');
  const selectedJourneyId = params.get('journey');
  const selectedJourney = selectedJourneyId
    ? journeysQuery.data?.features.find(
      (feature) => feature.properties.id === selectedJourneyId,
    )
    : undefined;
  const journeyStopCount = selectedJourney?.properties.stops.length;
  const selectedStopIndex = selectedJourney && selectedSlug
    ? selectedJourney.properties.stops.findIndex(
      (stop) => stop.slug === selectedSlug,
    )
    : -1;
  const selectedPlace = findSelectedPlace(
    selectedSlug,
    placesQuery.data,
    pendingQuery.data,
  );
  const panelLoading = Boolean(selectedSlug)
    && (placesQuery.isLoading || pendingQuery.isLoading);
  useEffect(() => {
    if (hasSelectedInitialPlace || !placesQuery.data) {
      return;
    }

    hasSelectedInitialPlace = true;

    // Read the live URL: a user may have selected a search result between
    // this render and the effect running.
    const currentParams = new URLSearchParams(window.location.search);

    if (
      currentParams.has('place')
      || currentParams.has('journey')
      || !placesQuery.data.features.some(
        (feature) => feature.properties.slug === 'jerusalem',
      )
    ) {
      return;
    }

    currentParams.set('place', 'jerusalem');
    router.replace(
      `${window.location.pathname}?${currentParams.toString()}`,
      { scroll: false },
    );
  }, [placesQuery.data, selectedSlug, selectedJourneyId, params, pathname, router]);

  function updateParams(changes: ParamChanges) {
    const nextParams = new URLSearchParams(params.toString());

    for (const [key, value] of Object.entries(changes)) {
      if (value) {
        nextParams.set(key, value);
      }
      else {
        nextParams.delete(key);
      }
    }

    const queryString = nextParams.toString();

    router.replace(
      queryString ? `${pathname}?${queryString}` : pathname,
      { scroll: false },
    );
  }

  const selectPlace = (slug: string) => {
    updateParams({ place: slug });
  };

  const selectSearchResult = (result: PlaceSearchResult) => {
    updateParams({ place: result.slug });
  };

  const clearSelection = () => {
    updateParams({ place: null });
  };

  const selectJourney = (journeyId: string) => {
    const journey = journeysQuery.data?.features.find(
      (feature) => feature.properties.id === journeyId,
    );
    const stops = journey?.properties.stops ?? [];
    const currentIsStop = selectedSlug
      ? stops.some((stop) => stop.slug === selectedSlug)
      : false;
    const place = currentIsStop
      ? selectedSlug
      : stops[0]?.slug ?? null;

    updateParams({ journey: journeyId, place });
  };

  const clearJourney = () => {
    updateParams({ journey: null });
  };

  const selectedJourneyGuide = selectedJourney && selectedStopIndex >= 0
    ? {
      name: selectedJourney.properties.name,
      stopIndex: selectedStopIndex,
      stopCount: selectedJourney.properties.stops.length,
      onPrevious: () => {
        const previousStop = selectedJourney.properties.stops[selectedStopIndex - 1];

        if (previousStop) {
          selectPlace(previousStop.slug);
        }
      },
      onNext: () => {
        const nextStop = selectedJourney.properties.stops[selectedStopIndex + 1];

        if (nextStop) {
          selectPlace(nextStop.slug);
        }
      },
    }
    : undefined;

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-background text-foreground">
      <Header
        places={placesQuery.data}
        pending={pendingQuery.data}
        journeys={journeysQuery.data}
        selectedJourneyId={selectedJourneyId}
        onSelectPlace={selectSearchResult}
        onSelectJourney={selectJourney}
        onClearJourney={clearJourney}
      />

      <div className="flex min-h-0 flex-1">
        <section
          aria-label={translate('mapLabel')}
          className="relative min-w-0 flex-1"
        >
          <div data-testid="atlas-map" className="absolute inset-0">
            <MapCanvas
              places={placesQuery.data}
              lines={linesQuery.data}
              journeys={journeysQuery.data}
              selectedSlug={selectedSlug}
              selectedJourneyId={selectedJourneyId}
              onSelectPlace={selectPlace}
              className="absolute inset-0"
            />
          </div>

          {journeyStopCount !== undefined
            ? (
              <div className="pointer-events-none absolute top-3 left-3 z-10 rounded-full border border-border bg-card/90 px-3 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur">
                {translate('journeyStopsCount', { count: journeyStopCount })}
              </div>
            )
            : placesQuery.data
              ? (
                <div className="pointer-events-none absolute top-3 left-3 z-10 rounded-full border border-border bg-card/90 px-3 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur">
                  {translate('placesCount', { count: placesQuery.data.features.length })}
                </div>
              )
              : null}

          {placesQuery.isLoading
            ? (
              <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex justify-center px-3">
                <span
                  role="status"
                  className="rounded-full border border-border bg-card/90 px-3 py-1 text-xs text-muted-foreground shadow-sm backdrop-blur"
                >
                  {translate('loadingPlaces')}
                </span>
              </div>
            )
            : null}

          {placesQuery.isError
            ? (
              <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex justify-center px-3">
                <span
                  role="alert"
                  className="rounded-full border border-border bg-card/90 px-3 py-1 text-xs text-muted-foreground shadow-sm backdrop-blur"
                >
                  {translate('placesLoadError')}
                </span>
              </div>
            )
            : null}
        </section>

        <aside className="hidden w-[380px] shrink-0 border-l border-border lg:block">
          <PlacePanel
            place={selectedPlace}
            locale={locale}
            isLoading={panelLoading}
            journeyGuide={selectedJourneyGuide}
            onClose={clearSelection}
            className="h-full"
          />
        </aside>
      </div>

      {selectedSlug
        ? (
          <div className="fixed inset-x-0 bottom-0 z-40 max-h-[65svh] overflow-hidden border-t border-border bg-card shadow-lg lg:hidden">
            <PlacePanel
              place={selectedPlace}
              locale={locale}
              isLoading={panelLoading}
              journeyGuide={selectedJourneyGuide}
              onClose={clearSelection}
              className="max-h-[65svh]"
            />
          </div>
        )
        : null}
    </div>
  );
}

export function Shell() {
  return (
    <Suspense fallback={<ShellFallback />}>
      <ShellContent />
    </Suspense>
  );
}
