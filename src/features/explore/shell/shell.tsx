'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Suspense, useMemo, useState,
} from 'react';

import { Drawer, DrawerContent } from '@/shared/components/ui/drawer';

import {
  activeFilterCount,
  EMPTY_FILTERS,
  FILTER_PARAM_KEYS,
  findSelectedPlace,
  parseFilters,
  selectAtlasPlaces,
  serializeFilters,
  useBooks,
  useFacets,
  useJourneys,
  useLines,
  usePendingPlaces,
  usePlaces,
  type AtlasFilters,
  type PlaceFeatureCollection,
  type PlaceLocale,
  type PlaceSearchResult,
} from '@/domains/places';
import { MapCanvas } from '@/features/explore/map';
import { ActiveFilterChips, FilterPanel } from '@/features/explore/shell/filters';
import { useCompactViewport } from '@/features/explore/shell/filters/use-compact-viewport';
import { routing } from '@/i18n/routing';

import { Header } from './header/header';
import { AtlasCommandPalette } from './header/command-palette';
import { MapKey } from './map-key';
import { MobileQuickActions } from './mobile-quick-actions';
import { PlacePanel, SamePointPanel } from './place-panel';
import { useDesktopViewport } from './use-desktop-viewport';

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

function ShellContent() {
  const translate = useTranslations('Atlas');
  const translatePanel = useTranslations('Panel');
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
  const booksQuery = useBooks(locale);
  const facetsQuery = useFacets();
  const params = useSearchParams();
  const paramsString = params.toString();
  const pathname = usePathname();
  const router = useRouter();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [focusListToken, setFocusListToken] = useState(0);
  const [samePointSlugs, setSamePointSlugs] = useState<string[] | null>(null);
  const isCompactViewport = useCompactViewport();
  const isDesktopViewport = useDesktopViewport();

  const selectedSlug = params.get('place');
  const selectedJourneyId = params.get('journey');
  const selectedJourney = selectedJourneyId
    ? journeysQuery.data?.features.find(
      (feature) => feature.properties.id === selectedJourneyId,
    )
    : undefined;
  const filters = useMemo(
    () => parseFilters(new URLSearchParams(paramsString)),
    [paramsString],
  );
  const journeySlugs = useMemo(
    () => (selectedJourney
      ? new Set(selectedJourney.properties.stops.map((stop) => stop.slug))
      : undefined),
    [selectedJourney],
  );
  const facets = facetsQuery.data;
  const filteredPlaces = useMemo(
    () => selectAtlasPlaces(placesQuery.data?.features, filters, { facets, journeySlugs }),
    [placesQuery.data, filters, facets, journeySlugs],
  );
  const samePointPlaces = useMemo(() => {
    if (!samePointSlugs) {
      return [];
    }

    const slugs = new Set(samePointSlugs);

    return filteredPlaces.filter((place) => slugs.has(place.properties.slug));
  }, [filteredPlaces, samePointSlugs]);
  const filteredCollection = useMemo<PlaceFeatureCollection | undefined>(
    () => (placesQuery.data
      ? { type: 'FeatureCollection', features: filteredPlaces }
      : undefined),
    [filteredPlaces, placesQuery.data],
  );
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
  const selectedPlaceFromSamePoint = Boolean(
    selectedSlug
    && samePointPlaces.some((place) => place.properties.slug === selectedSlug),
  );
  const samePointBackLabel = selectedPlaceFromSamePoint
    ? translatePanel('samePoint.backToGroup', { count: samePointPlaces.length })
    : undefined;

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

  function applyFilters(next: AtlasFilters) {
    setSamePointSlugs(null);
    const nextParams = new URLSearchParams(params.toString());
    const filterParams = serializeFilters(next);

    for (const key of FILTER_PARAM_KEYS) {
      nextParams.delete(key);
    }

    filterParams.forEach((value, key) => {
      nextParams.set(key, value);
    });

    if (
      selectedSlug
      && !selectAtlasPlaces(placesQuery.data?.features, next, { facets, journeySlugs })
        .some((place) => place.properties.slug === selectedSlug)
    ) {
      nextParams.delete('place');
    }

    const queryString = nextParams.toString();

    router.replace(
      queryString ? `${pathname}?${queryString}` : pathname,
      { scroll: false },
    );
    setFiltersOpen(false);
  }

  function resetFilters() {
    applyFilters(EMPTY_FILTERS);
  }

  const selectPlace = (slug: string) => {
    setSamePointSlugs(null);
    setMobileListOpen(false);
    updateParams({ place: slug });
  };

  const selectPlaceFromSamePoint = (slug: string) => {
    setMobileListOpen(false);
    updateParams({ place: slug });
  };

  const selectSearchResult = (result: PlaceSearchResult) => {
    setSamePointSlugs(null);
    setMobileListOpen(false);
    updateParams({ place: result.slug });
  };

  const clearSelection = () => {
    setSamePointSlugs(null);
    setMobileListOpen(false);
    updateParams({ place: null });
  };

  const showPlaceList = () => {
    setSamePointSlugs(null);

    if (selectedSlug) {
      updateParams({ place: null });
    }

    setMobileListOpen(true);
    setFocusListToken((token) => token + 1);
  };

  const openSamePoint = (slugs: string[]) => {
    if (slugs.length < 2) {
      return;
    }

    setSamePointSlugs(slugs);
    setMobileListOpen(false);

    if (selectedSlug) {
      updateParams({ place: null });
    }
  };

  const backToSamePoint = () => {
    setMobileListOpen(false);
    updateParams({ place: null });
  };

  const closeSamePointChooser = () => {
    setSamePointSlugs(null);
    setMobileListOpen(false);

    if (selectedSlug) {
      updateParams({ place: null });
    }
  };

  const closeMobilePanel = () => {
    setSamePointSlugs(null);
    setMobileListOpen(false);
    updateParams({ place: null });
  };

  const selectJourney = (journeyId: string) => {
    setSamePointSlugs(null);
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

    setMobileListOpen(false);
    updateParams({ journey: journeyId, place });
  };

  const clearJourney = () => {
    updateParams({ journey: null, place: null });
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
    <Drawer
      open={filtersOpen}
      onOpenChange={setFiltersOpen}
      swipeDirection={isCompactViewport ? 'down' : 'right'}
      showSwipeHandle={isCompactViewport}
    >
      <div className="flex h-svh flex-col overflow-hidden bg-background text-foreground">
        <Header
          journeys={journeysQuery.data}
          selectedJourneyId={selectedJourneyId}
          selectedPlace={selectedPlace}
          onSelectJourney={selectJourney}
          onClearJourney={clearJourney}
          activeFilterCount={activeFilterCount(filters)}
          searchOpen={searchOpen}
          onOpenSearch={() => setSearchOpen(true)}
        />

        <AtlasCommandPalette
          open={searchOpen}
          onOpenChange={setSearchOpen}
          places={placesQuery.data}
          pending={pendingQuery.data}
          journeys={journeysQuery.data}
          onSelectPlace={selectSearchResult}
          onSelectJourney={selectJourney}
        />

        <div className="flex min-h-0 flex-1">
          <section
            aria-label={translate('mapLabel')}
            className="relative min-w-0 flex-1"
          >
            <div data-testid="map-canvas" className="absolute inset-0">
              <MapCanvas
                places={filteredCollection}
                lines={linesQuery.data}
                journeys={journeysQuery.data}
                selectedSlug={selectedSlug}
                selectedJourneyId={selectedJourneyId}
                activePointSlugs={samePointSlugs}
                onSelectPlace={selectPlace}
                onSelectPointGroup={openSamePoint}
                className="absolute inset-0"
              />
            </div>

            <MobileQuickActions
              journeys={journeysQuery.data}
              selectedJourneyId={selectedJourneyId}
              onSelectJourney={selectJourney}
              onClearJourney={clearJourney}
              searchOpen={searchOpen}
              onOpenSearch={() => setSearchOpen(true)}
            />

            <div className="pointer-events-none absolute top-3 left-3 z-10 flex max-w-[calc(100%-1.5rem)] flex-wrap items-center gap-2">
              {journeyStopCount !== undefined
                ? (
                  <span data-testid="map-count" className="inline-flex h-8 items-center rounded-full py-0 border border-border bg-card/90 px-4 text-xs font-medium text-foreground shadow-sm backdrop-blur">
                    {translate('journeyStopsCount', { count: journeyStopCount })}
                  </span>
                )
                : placesQuery.data
                  ? (
                    <button
                      type="button"
                      data-testid="map-count"
                      onClick={showPlaceList}
                      aria-label={translate('showPlaceList')}
                      className="pointer-events-auto inline-flex h-8 items-center rounded-full border border-border bg-card/90 px-4 text-xs font-medium text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      {translate('placesCount', { count: filteredPlaces.length })}
                    </button>
                  )
                  : null}

              <div className="pointer-events-auto max-w-full">
                <ActiveFilterChips
                  filters={filters}
                  books={booksQuery.data}
                  onChange={applyFilters}
                  onReset={resetFilters}
                />
              </div>
            </div>

            <MapKey journeySelected={Boolean(selectedJourneyId)} />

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

          {isDesktopViewport
            ? (
              <aside className="hidden w-[380px] shrink-0 border-l border-border lg:block">
                {selectedPlaceFromSamePoint
                  ? (
                    <PlacePanel
                      place={selectedPlace}
                      places={filteredPlaces}
                      locale={locale}
                      journeys={journeysQuery.data}
                      onSelectJourney={selectJourney}
                      activeJourneyId={selectedJourneyId ?? undefined}
                      journeyGuide={selectedJourneyGuide}
                      journeyName={selectedJourney?.properties.name}
                      onClearJourney={clearJourney}
                      onSelectPlace={selectPlace}
                      onClose={backToSamePoint}
                      backLabel={samePointBackLabel}
                      focusListToken={focusListToken}
                      className="h-full"
                    />
                  )
                  : samePointPlaces.length > 1
                    ? (
                      <SamePointPanel
                        places={samePointPlaces}
                        locale={locale}
                        onSelectPlace={selectPlaceFromSamePoint}
                        onClose={closeSamePointChooser}
                        className="h-full"
                      />
                    )
                    : (
                      <PlacePanel
                        place={selectedPlace}
                        places={filteredPlaces}
                        locale={locale}
                        journeys={journeysQuery.data}
                        onSelectJourney={selectJourney}
                        activeJourneyId={selectedJourneyId ?? undefined}
                        journeyGuide={selectedJourneyGuide}
                        journeyName={selectedJourney?.properties.name}
                        onClearJourney={clearJourney}
                        onSelectPlace={selectPlace}
                        onClose={clearSelection}
                        focusListToken={focusListToken}
                        className="h-full"
                      />
                    )}
              </aside>
            )
            : null}
        </div>

        {!isDesktopViewport
          && (selectedSlug || mobileListOpen || samePointPlaces.length > 1)
          ? (
            <div className="fixed inset-x-0 bottom-0 z-40 max-h-[65svh] overflow-hidden border-t border-border bg-surface shadow-lg lg:hidden">
              {selectedPlaceFromSamePoint
                ? (
                  <PlacePanel
                    place={selectedPlace}
                    places={filteredPlaces}
                    locale={locale}
                    journeys={journeysQuery.data}
                    onSelectJourney={selectJourney}
                    activeJourneyId={selectedJourneyId ?? undefined}
                    journeyGuide={selectedJourneyGuide}
                    journeyName={selectedJourney?.properties.name}
                    onClearJourney={clearJourney}
                    onSelectPlace={selectPlace}
                    onClose={backToSamePoint}
                    backLabel={samePointBackLabel}
                    showListClose
                    focusListToken={focusListToken}
                    className="max-h-[65svh]"
                  />
                )
                : samePointPlaces.length > 1
                  ? (
                    <SamePointPanel
                      places={samePointPlaces}
                      locale={locale}
                      onSelectPlace={selectPlaceFromSamePoint}
                      onClose={closeSamePointChooser}
                      className="max-h-[65svh]"
                    />
                  )
                  : (
                    <PlacePanel
                      place={selectedPlace}
                      places={filteredPlaces}
                      locale={locale}
                      journeys={journeysQuery.data}
                      onSelectJourney={selectJourney}
                      activeJourneyId={selectedJourneyId ?? undefined}
                      journeyGuide={selectedJourneyGuide}
                      journeyName={selectedJourney?.properties.name}
                      onClearJourney={clearJourney}
                      onSelectPlace={selectPlace}
                      onClose={closeMobilePanel}
                      showListClose
                      focusListToken={focusListToken}
                      className="max-h-[65svh]"
                    />
                  )}
            </div>
          )
          : null}

        <DrawerContent data-testid="filter-panel" className="bg-surface">
          <FilterPanel
            open={filtersOpen}
            books={booksQuery.data}
            places={placesQuery.data?.features}
            facets={facets}
            journeySlugs={selectedJourney?.properties.stops.map((stop) => stop.slug)}
            appliedFilters={filters}
            onApply={applyFilters}
            onReset={resetFilters}
          />
        </DrawerContent>
      </div>
    </Drawer>
  );
}

export function Shell() {
  return (
    <Suspense fallback={<ShellFallback />}>
      <ShellContent />
    </Suspense>
  );
}
