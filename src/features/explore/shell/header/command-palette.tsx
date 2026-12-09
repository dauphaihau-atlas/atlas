'use client';

import { useTranslations } from 'next-intl';
import {
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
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

import {
  normalizeSearchText,
  searchPlaces,
  type JourneyFeature,
  type JourneyFeatureCollection,
  type PendingPlace,
  type PlaceFeatureCollection,
  type PlaceSearchResult,
} from '@/domains/places';

type AtlasCommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  places: PlaceFeatureCollection | undefined;
  pending: PendingPlace[] | undefined;
  journeys: JourneyFeatureCollection | undefined;
  onSelectPlace: (result: PlaceSearchResult) => void;
  onSelectJourney: (journeyId: string) => void;
};

function sortJourneys(journeys: JourneyFeature[]): JourneyFeature[] {
  return [...journeys].sort(
    (left, right) => left.properties.eraOrder - right.properties.eraOrder
      || left.properties.order - right.properties.order
      || left.properties.name.localeCompare(right.properties.name),
  );
}

export function AtlasCommandPalette({
  open,
  onOpenChange,
  places,
  pending,
  journeys,
  onSelectPlace,
  onSelectJourney,
}: AtlasCommandPaletteProps) {
  const translate = useTranslations('Header');
  const translatePanel = useTranslations('Panel');
  const isDesktopViewport = useDesktopViewport();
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

  const placeResults = useMemo(() => {
    if (!hasQuery) {
      return [];
    }

    return searchPlaces(deferredQuery, places?.features, pending, 8);
  }, [deferredQuery, hasQuery, pending, places]);

  const journeyResults = useMemo(() => {
    const features = journeys?.features ?? [];

    if (!hasQuery) {
      return sortJourneys(features);
    }

    const normalizedQuery = normalizeSearchText(deferredQuery);
    const matches = features.filter((journey) => {
      const { name, stops } = journey.properties;

      return normalizeSearchText(name).includes(normalizedQuery)
        || stops.some(
          (stop) => normalizeSearchText(stop.name).includes(normalizedQuery),
        );
    });

    return sortJourneys(matches);
  }, [deferredQuery, hasQuery, journeys]);

  const actionLabel = activeValue.startsWith('place-')
    ? translate('openPlace')
    : activeValue.startsWith('journey-')
      ? translate('openJourney')
      : translate('selectAction');

  const showEmpty = hasQuery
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
        {showEmpty
          ? (
            <CommandEmpty>{translate('noCommandResults')}</CommandEmpty>
          )
          : null}

        {placeResults.length > 0
          ? (
            <CommandGroup heading={translate('placesGroup')}>
              {placeResults.map((result) => (
                <CommandItem
                  key={`${result.kind}-${result.slug}`}
                  value={`place-${result.kind}-${result.slug}`}
                  onSelect={() => choosePlace(result)}
                >
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {result.name}
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                    {translatePanel(`category.${result.category}`)}
                    {result.kind === 'pending'
                      ? (
                        <span className="rounded-full border border-dashed border-border px-1.5 py-0.5 text-[10px] tracking-wide uppercase">
                          {translate('unlocated')}
                        </span>
                      )
                      : null}
                  </span>
                </CommandItem>
              ))}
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
      <CommandFooter>
        <Kbd>↵</Kbd>
        <span>{actionLabel}</span>
      </CommandFooter>
    </>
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
          className="h-[min(85svh,40rem)] bg-popover"
        >
          <DrawerTitle className="sr-only">
            {translate('commandTitle')}
          </DrawerTitle>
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
    </CommandDialog>
  );
}
