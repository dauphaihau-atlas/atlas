'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/shared/components/ui/drawer';

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/shared/components/ui/command';

import { Kbd } from '@/shared/components/ui/kbd';

import { useDesktopViewport } from '@/features/explore/shell/use-desktop-viewport';
import { useVisualViewportHeight } from '@/features/explore/shell/use-visual-viewport-height';

import {
  matchSearchTextBand,
  normalizeSearchText,
  placeTypeLabel,
  searchPlaces,
  type JourneyFeature,
  type JourneyFeatureCollection,
  type PendingPlace,
  type PlaceFacets,
  type PlaceFeatureCollection,
  type PlaceSearchResult,
} from '@/domains/places';

type AtlasCommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  places: PlaceFeatureCollection | undefined;
  pending: PendingPlace[] | undefined;
  journeys: JourneyFeatureCollection | undefined;
  facets: PlaceFacets | undefined;
  isIndexLoading: boolean;
  onSelectPlace: (result: PlaceSearchResult) => void;
  onSelectJourney: (journeyId: string) => void;
};

function compareJourneys(left: JourneyFeature, right: JourneyFeature): number {
  return left.properties.eraOrder - right.properties.eraOrder
    || left.properties.order - right.properties.order
    || left.properties.name.localeCompare(right.properties.name);
}

function sortJourneys(journeys: JourneyFeature[]): JourneyFeature[] {
  return [...journeys].sort(compareJourneys);
}

/**
 * Relevance band for a journey against a normalized query. Lower is better;
 * `undefined` means the journey does not match.
 */
function journeyMatchBand(
  normalizedQuery: string,
  journey: JourneyFeature,
): number | undefined {
  const { name, stops } = journey.properties;
  const nameOffset = matchSearchTextBand(normalizedQuery, name);

  if (nameOffset !== undefined) {
    return nameOffset;
  }

  let bestStopBand: number | undefined;

  for (const stop of stops) {
    const offset = matchSearchTextBand(normalizedQuery, stop.name);

    if (offset === undefined) {
      continue;
    }

    const band = offset === 0 ? 4 : offset === 3 ? 6 : 5;

    if (bestStopBand === undefined || band < bestStopBand) {
      bestStopBand = band;
    }
  }

  return bestStopBand;
}

export function AtlasCommandPalette({
  open,
  onOpenChange,
  places,
  pending,
  journeys,
  facets,
  isIndexLoading,
  onSelectPlace,
  onSelectJourney,
}: AtlasCommandPaletteProps) {
  const translate = useTranslations('Header');
  const translateType = useTranslations('PlaceTypes');
  const isDesktopViewport = useDesktopViewport();
  const visualViewportHeight = useVisualViewportHeight();
  const [query, setQuery] = useState('');
  const [activeValue, setActiveValue] = useState('');
  const deferredQuery = useDeferredValue(query);

  const hasQuery = deferredQuery.trim().length > 0;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey)
        && event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault();
        onOpenChange(!open);
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpenChange, open]);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setQuery('');
      setActiveValue('');
    }

    onOpenChange(nextOpen);
  }

  const referenceCounts = useMemo(
    () => facets
      ? new Map([...facets].map(
        ([slug, facet]) => [slug, facet.referenceCount] as const,
      ))
      : undefined,
    [facets],
  );

  const placeResults = useMemo(() => {
    if (!hasQuery) {
      return [];
    }

    return searchPlaces(deferredQuery, places?.features, pending, {
      limit: 8,
      referenceCounts,
    });
  }, [deferredQuery, hasQuery, pending, places, referenceCounts]);

  const journeyResults = useMemo(() => {
    const features = journeys?.features ?? [];

    if (!hasQuery) {
      return sortJourneys(features);
    }

    const normalizedQuery = normalizeSearchText(deferredQuery);
    const matches: { journey: JourneyFeature; band: number }[] = [];

    for (const journey of features) {
      const band = journeyMatchBand(normalizedQuery, journey);

      if (band !== undefined) {
        matches.push({ journey, band });
      }
    }

    return matches
      .sort((left, right) => left.band - right.band
        || compareJourneys(left.journey, right.journey))
      .map(({ journey }) => journey);
  }, [deferredQuery, hasQuery, journeys]);

  const namedPlaceResults = placeResults.filter(
    (result) => !(result.kind === 'mapped' && result.matchedAlternativeName),
  );
  const aliasPlaceResults = placeResults.filter(
    (result): result is Extract<PlaceSearchResult, { kind: 'mapped' }> => (
      result.kind === 'mapped' && Boolean(result.matchedAlternativeName)
    ),
  );

  const actionLabel = activeValue.startsWith('place-')
    ? translate('openPlace')
    : activeValue.startsWith('journey-')
      ? translate('openJourney')
      : translate('selectAction');

  const showLoading = isIndexLoading
    && placeResults.length === 0
    && journeyResults.length === 0;

  const showEmpty = hasQuery
    && !showLoading
    && placeResults.length === 0
    && journeyResults.length === 0;

  function choosePlace(result: PlaceSearchResult) {
    setQuery('');
    onSelectPlace(result);
    handleOpenChange(false);
  }

  function chooseJourney(journeyId: string) {
    setQuery('');
    onSelectJourney(journeyId);
    handleOpenChange(false);
  }

  function renderPlaceItem(result: PlaceSearchResult) {
    return (
      <CommandItem
        key={`${result.kind}-${result.slug}`}
        value={`place-${result.kind}-${result.slug}`}
        onSelect={() => choosePlace(result)}
      >
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate font-medium">
            {result.name}
          </span>
          {result.kind === 'mapped' && result.aliases?.length
            ? (
              <span className="truncate text-xs text-muted-foreground">
                {translate('aliasSummary', {
                  names: result.aliases.join(', '),
                })}
              </span>
            )
            : null}
          {result.kind === 'mapped' && result.matchedAlternativeName
            ? (
              <span className="truncate text-xs text-muted-foreground">
                {translate('alsoCalled', {
                  name: result.matchedAlternativeName,
                })}
              </span>
            )
            : null}
        </span>
        <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
          {placeTypeLabel(translateType, result.primaryType)}
          {result.kind === 'pending'
            ? (
              <span className="rounded-full border border-dashed border-border px-1.5 py-0.5 text-[10px] tracking-wide uppercase">
                {translate('unlocated')}
              </span>
            )
            : null}
        </span>
      </CommandItem>
    );
  }

  const commandProps = {
    shouldFilter: false,
    value: activeValue,
    onValueChange: setActiveValue,
  };
  const commandBody = (
    <>
      <CommandInput
        autoFocus
        value={query}
        onValueChange={(nextQuery) => {
          setQuery(nextQuery);
          setActiveValue('');
        }}
        placeholder={translate('searchPalettePlaceholder')}
      />
      <CommandList>
        {showLoading
          ? (
            <div
              role="status"
              className="flex flex-1 items-center justify-center px-4 py-6 text-center text-sm text-muted-foreground"
            >
              {translate('loadingSearch')}
            </div>
          )
          : null}

        {showEmpty
          ? (
            <CommandEmpty>{translate('noCommandResults')}</CommandEmpty>
          )
          : null}

        {namedPlaceResults.length > 0
          ? (
            <CommandGroup heading={translate('placesGroup')}>
              {namedPlaceResults.map((result) => renderPlaceItem(result))}
            </CommandGroup>
          )
          : null}

        {aliasPlaceResults.length > 0
          ? (
            <CommandGroup heading={translate('matchedAliasesGroup')}>
              {aliasPlaceResults.map((result) => renderPlaceItem(result))}
            </CommandGroup>
          )
          : null}

        {journeyResults.length > 0
          ? (
            <CommandGroup heading={translate('journeysGroup')}>
              {journeyResults.map((journey) => {
                const {
                  id, name, eraName, stops,
                } = journey.properties;
                const stopsLabel = translate('journeyStops', {
                  count: stops.length,
                });
                const routeLabel = stops.length > 0
                  ? `${stops[0]?.name} \u2192 ${stops[stops.length - 1]?.name}`
                  : undefined;
                const detail = [
                  eraName,
                  routeLabel,
                  stopsLabel,
                ].filter(Boolean).join(' \u00b7 ');

                return (
                  <CommandItem
                    key={id}
                    value={`journey-${id}`}
                    onSelect={() => chooseJourney(id)}
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate font-medium">
                        {name}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {detail}
                      </span>
                    </span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          )
          : null}
      </CommandList>
    </>
  );

  const commandFooter = (
    <CommandFooter>
      <Kbd>↵</Kbd>
      <span>{actionLabel}</span>
    </CommandFooter>
  );

  if (!isDesktopViewport) {
    return (
      <Drawer
        open={open}
        onOpenChange={handleOpenChange}
        swipeDirection="down"
        showSwipeHandle
      >
        <DrawerContent
          data-testid="search-sheet"
          className="bg-popover"
          style={
            visualViewportHeight > 0
              ? { maxHeight: `calc(${visualViewportHeight}px - 6rem)` }
              : undefined
          }
        >
          <DrawerHeader className="flex h-16 shrink-0 flex-row items-center justify-between gap-3 border-b border-border px-5 py-0 text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
            <DrawerTitle className="font-serif text-2xl leading-tight font-medium tracking-tight text-foreground">
              {translate('commandTitle')}
            </DrawerTitle>
            <DrawerClose
              aria-label={translate('closeSearch')}
              className="-mr-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X aria-hidden="true" className="size-4" />
            </DrawerClose>
          </DrawerHeader>
          <DrawerDescription className="sr-only">
            {translate('commandDescription')}
          </DrawerDescription>
          <Command
            className="min-h-0 flex-1 rounded-none border-0 bg-transparent p-0"
            {...commandProps}
          >
            {commandBody}
          </Command>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={translate('commandTitle')}
      description={translate('commandDescription')}
      commandProps={commandProps}
    >
      {commandBody}
      {commandFooter}
    </CommandDialog>
  );
}
