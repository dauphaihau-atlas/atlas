'use client';

import { useTranslations } from 'next-intl';
import { Suspense } from 'react';

import { Drawer, DrawerContent } from '@/shared/components/ui/drawer';

import { MapCanvas } from '@/features/explore/map';
import { FilterPanel } from '@/features/explore/shell/filters';

import { AtlasCommandPalette } from './header/command-palette';
import { Header } from './header/header';
import { MapOverlay } from './explorer/map-overlay';
import { MobileQuickActions } from './mobile-quick-actions';
import { SelectionPanel } from './explorer/selection-panel';
import { useAtlasExplorer } from './explorer/use-atlas-explorer';

function ShellFallback() {
  const translate = useTranslations('Atlas');

  return (
    <div className="flex h-svh items-center justify-center bg-background">
      <span role="status" className="text-sm text-muted-foreground">
        {translate('openingAtlas')}
      </span>
    </div>
  );
}

function ShellContent() {
  const translate = useTranslations('Atlas');
  const {
    locale,
    placesQuery,
    pendingQuery,
    journeysQuery,
    linesQuery,
    booksQuery,
    facets,
    filters,
    filterCount,
    filteredPlaces,
    filteredCollection,
    selectedSlug,
    selectedJourneyId,
    selectedJourney,
    selectedPlace,
    selectedPlaceFromSamePoint,
    samePointSlugs,
    samePointPlaces,
    samePointBackLabel,
    selectedJourneyGuide,
    journeyStopCount,
    filtersOpen,
    setFiltersOpen,
    searchOpen,
    setSearchOpen,
    mobileListOpen,
    focusListToken,
    isCompactViewport,
    isDesktopViewport,
    applyFilters,
    resetFilters,
    selectPlace,
    selectPlaceFromSamePoint,
    selectSearchResult,
    clearSelection,
    showPlaceList,
    openSamePoint,
    backToSamePoint,
    closeSamePointChooser,
    closeMobilePanel,
    selectJourney,
    clearJourney,
  } = useAtlasExplorer();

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
          activeFilterCount={filterCount}
          searchOpen={searchOpen}
          onOpenSearch={() => setSearchOpen(true)}
        />

        <AtlasCommandPalette
          open={searchOpen}
          onOpenChange={setSearchOpen}
          places={placesQuery.data}
          pending={pendingQuery.data}
          journeys={journeysQuery.data}
          facets={facets}
          isIndexLoading={
            placesQuery.isLoading
            || pendingQuery.isLoading
            || journeysQuery.isLoading
          }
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

            <MapOverlay
              journeyStopCount={journeyStopCount}
              placeCount={filteredPlaces.length}
              placesAvailable={Boolean(placesQuery.data)}
              isLoading={placesQuery.isLoading}
              isError={placesQuery.isError}
              filters={filters}
              books={booksQuery.data}
              journeySelected={Boolean(selectedJourneyId)}
              onShowPlaceList={showPlaceList}
              onApplyFilters={applyFilters}
              onResetFilters={resetFilters}
            />
          </section>

          <aside className="hidden w-[380px] shrink-0 border-l border-border lg:block">
            <SelectionPanel
              selectedPlace={selectedPlace}
              selectedPlaceFromSamePoint={selectedPlaceFromSamePoint}
              samePointPlaces={samePointPlaces}
              places={placesQuery.data ? filteredPlaces : undefined}
              locale={locale}
              journeys={journeysQuery.data}
              selectedJourneyId={selectedJourneyId}
              selectedJourneyName={selectedJourney?.properties.name}
              journeyGuide={selectedJourneyGuide}
              focusListToken={focusListToken}
              backLabel={samePointBackLabel}
              className="h-full"
              onSelectPlace={selectPlace}
              onSelectSamePointPlace={selectPlaceFromSamePoint}
              onSelectJourney={selectJourney}
              onClearJourney={clearJourney}
              onBackToSamePoint={backToSamePoint}
              onCloseSamePoint={closeSamePointChooser}
              onCloseSelection={clearSelection}
            />
          </aside>
        </div>

        {!isDesktopViewport
          && (selectedSlug || mobileListOpen || samePointPlaces.length > 1)
          ? (
            <div className="fixed inset-x-0 bottom-0 z-40 max-h-[65svh] overflow-hidden border-t border-border bg-surface shadow-lg lg:hidden">
              <SelectionPanel
                selectedPlace={selectedPlace}
                selectedPlaceFromSamePoint={selectedPlaceFromSamePoint}
                samePointPlaces={samePointPlaces}
                places={placesQuery.data ? filteredPlaces : undefined}
                locale={locale}
                journeys={journeysQuery.data}
                selectedJourneyId={selectedJourneyId}
                selectedJourneyName={selectedJourney?.properties.name}
                journeyGuide={selectedJourneyGuide}
                focusListToken={focusListToken}
                backLabel={samePointBackLabel}
                showListClose
                className="max-h-[65svh]"
                onSelectPlace={selectPlace}
                onSelectSamePointPlace={selectPlaceFromSamePoint}
                onSelectJourney={selectJourney}
                onClearJourney={clearJourney}
                onBackToSamePoint={backToSamePoint}
                onCloseSamePoint={closeSamePointChooser}
                onCloseSelection={closeMobilePanel}
              />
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
