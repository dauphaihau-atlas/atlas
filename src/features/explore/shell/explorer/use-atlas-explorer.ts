'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';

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
import { useCompactViewport } from '@/features/explore/shell/filters/use-compact-viewport';
import { routing } from '@/i18n/routing';

import { useDesktopViewport } from '../use-desktop-viewport';

type ParamChanges = {
  place?: string | null;
  journey?: string | null;
};

export function useAtlasExplorer() {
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
  const filterCount = activeFilterCount(filters);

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

  return {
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
  };
}
