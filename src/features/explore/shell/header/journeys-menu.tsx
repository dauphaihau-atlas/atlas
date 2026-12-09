'use client';

import {
  Check,
  Route,
  Search,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  useMemo, useState, useSyncExternalStore,
} from 'react';

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/shared/components/ui/drawer';
import { Input } from '@/shared/components/ui/input';
import { cn } from '@/shared/lib/utils';

import { useCompactViewport } from '@/features/explore/shell/filters/use-compact-viewport';

import type {
  JourneyFeature,
  JourneyFeatureCollection,
} from '@/domains/places';

type JourneysMenuProps = {
  journeys: JourneyFeatureCollection | undefined;
  selectedJourneyId: string | null;
  onSelectJourney: (journeyId: string) => void;
  onClearJourney: () => void;
  variant?: 'header' | 'floating';
};

type EraGroup = {
  eraId: string;
  eraName: string;
  eraOrder: number;
  journeys: JourneyFeature[];
};

const itemClassName =
  'flex w-full flex-col items-stretch gap-1 rounded-xl border border-transparent px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';
const selectedItemClassName =
  'border-primary bg-secondary hover:bg-secondary';
const nameRowClassName =
  'flex items-start justify-between gap-2 font-sans text-lg leading-tight font-medium text-foreground';
const detailClassName =
  'truncate text-xs leading-relaxed text-muted-foreground';
const eraLabelClassName =
  'sticky top-0 z-10 block bg-surface px-5 py-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase';
const subscribeToNothing = () => () => {};
const triggerClassName =
  'inline-flex size-9 items-center justify-center gap-1.5 rounded-lg border px-0 text-xs font-medium transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm xl:w-auto xl:px-3';
const floatingTriggerClassName =
  'inline-flex size-12 items-center justify-center rounded-full border shadow-lg shadow-foreground/10 transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50';
const triggerInactiveClassName =
  'border-border bg-card text-foreground hover:bg-muted';
const triggerActiveClassName =
  'border-primary bg-primary text-primary-foreground hover:bg-primary/80';

function normalizeSearchText(value: string) {
  return value
    .toLocaleLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/g, 'd');
}

function groupJourneys(features: JourneyFeature[]): EraGroup[] {
  const groupsById = new Map<string, EraGroup>();

  for (const journey of features) {
    const { eraId, eraName, eraOrder } = journey.properties;
    const group = groupsById.get(eraId);

    if (group) {
      group.journeys.push(journey);
    }
    else {
      groupsById.set(eraId, {
        eraId,
        eraName,
        eraOrder,
        journeys: [journey],
      });
    }
  }

  const groups = [...groupsById.values()];

  for (const group of groups) {
    group.journeys.sort(
      (left, right) => left.properties.order - right.properties.order
        || left.properties.name.localeCompare(right.properties.name),
    );
  }

  groups.sort(
    (left, right) => left.eraOrder - right.eraOrder
      || left.eraName.localeCompare(right.eraName),
  );

  return groups;
}

function stopSummary(
  journey: JourneyFeature,
  translateStops: (count: number) => string,
) {
  const { stops } = journey.properties;
  const firstStop = stops[0];
  const lastStop = stops[stops.length - 1];
  const stopCount = translateStops(stops.length);

  if (!firstStop || !lastStop) {
    return stopCount;
  }

  const route = firstStop === lastStop
    ? firstStop.name
    : `${firstStop.name} → ${lastStop.name}`;

  return `${route} · ${stopCount}`;
}

export function JourneysMenu({
  journeys,
  selectedJourneyId,
  onSelectJourney,
  onClearJourney,
  variant = 'header',
}: JourneysMenuProps) {
  const translate = useTranslations('Header');
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const isFloating = variant === 'floating';
  const triggerSurfaceClassName = isFloating
    ? floatingTriggerClassName
    : triggerClassName;
  const triggerIconClassName = isFloating ? 'size-5' : 'size-4';
  const isCompactViewport = useCompactViewport();
  const mounted = useSyncExternalStore(subscribeToNothing, () => true, () => false);
  const features = useMemo(() => journeys?.features ?? [], [journeys]);
  const isDisabled = features.length === 0;
  const groups = useMemo(() => groupJourneys(features), [features]);
  const normalizedQuery = normalizeSearchText(query.trim());
  const visibleGroups = useMemo(() => {
    if (!normalizedQuery) {
      return groups;
    }

    return groups
      .map((group) => ({
        ...group,
        journeys: group.journeys.filter((journey) => {
          const searchable = [
            journey.properties.name,
            group.eraName,
            ...journey.properties.stops.map((stop) => stop.name),
          ].join(' ');

          return normalizeSearchText(searchable).includes(normalizedQuery);
        }),
      }))
      .filter((group) => group.journeys.length > 0);
  }, [groups, normalizedQuery]);
  const hasVisibleJourneys = visibleGroups.length > 0;
  const hasSelection = selectedJourneyId !== null;

  // Render a non-interactive trigger during SSR/first hydration. The async
  // journey data is absent on the server, and Base UI's disabled attribute
  // does not hydrate consistently; the real drawer mounts after hydration.
  if (!mounted) {
    return (
      <button
        type="button"
        disabled
        aria-label={translate('journeys')}
        className={cn(triggerSurfaceClassName, triggerInactiveClassName)}
      >
        <Route aria-hidden className={cn('shrink-0', triggerIconClassName)} />
        {isFloating
          ? null
          : <span className="hidden xl:inline">{translate('journeys')}</span>}
      </button>
    );
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);

    if (!nextOpen) {
      setQuery('');
    }
  }

  function selectJourney(journeyId: string) {
    onSelectJourney(journeyId);
    handleOpenChange(false);
  }

  function clearJourney() {
    onClearJourney();
    handleOpenChange(false);
  }

  return (
    <Drawer
      open={open}
      onOpenChange={handleOpenChange}
      swipeDirection={isCompactViewport ? 'down' : 'right'}
      showSwipeHandle={isCompactViewport}
    >
      <DrawerTrigger
        disabled={isDisabled}
        aria-label={translate('journeys')}
        className={cn(
          triggerSurfaceClassName,
          hasSelection ? triggerActiveClassName : triggerInactiveClassName,
        )}
      >
        <Route aria-hidden className={cn('shrink-0', triggerIconClassName)} />
        {isFloating
          ? null
          : <span className="hidden xl:inline">{translate('journeys')}</span>}
      </DrawerTrigger>

      <DrawerContent data-testid="journey-panel" className="bg-surface">
        <div className="flex h-full min-h-0 flex-col overflow-hidden">
          <DrawerHeader className="flex h-16 shrink-0 flex-row items-center justify-between gap-3 border-b border-border bg-surface px-5 py-0 text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
            <DrawerTitle className="font-serif text-2xl leading-tight font-medium tracking-tight text-foreground">
              {translate('chooseJourney')}
            </DrawerTitle>
            <DrawerClose
              aria-label={translate('closeJourneys')}
              className="-mr-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X aria-hidden="true" className="size-4" />
            </DrawerClose>
          </DrawerHeader>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="px-5 pt-4 pb-2">
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  type="search"
                  size="lg"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label={translate('searchJourneys')}
                  placeholder={translate('searchJourneys')}
                  autoComplete="off"
                  className="pl-9"
                />
              </div>
            </div>

            <div className="pb-6">
              {hasVisibleJourneys
                ? visibleGroups.map((group) => (
                  <section key={group.eraId} className="pb-4 last:pb-0">
                    <h3 className={eraLabelClassName}>{group.eraName}</h3>
                    <div className="flex flex-col gap-1 px-2">
                      {group.journeys.map((journey) => {
                        const isSelected = selectedJourneyId === journey.properties.id;

                        return (
                          <button
                            key={journey.properties.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => selectJourney(journey.properties.id)}
                            className={cn(itemClassName, isSelected && selectedItemClassName)}
                          >
                            <span className={nameRowClassName}>
                              <span>{journey.properties.name}</span>
                              {isSelected
                                ? <Check aria-hidden className="mt-1 size-4 shrink-0 text-foreground" />
                                : null}
                            </span>
                            <span className={detailClassName}>
                              {stopSummary(
                                journey,
                                (count) => translate('journeyStops', { count }),
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                ))
                : (
                  <p className="px-5 py-8 text-center text-sm text-muted-foreground">
                    {translate('noJourneys')}
                  </p>
                )}
            </div>
          </div>

          {hasSelection
            ? (
              <DrawerFooter className="shrink-0 border-t border-border bg-surface px-5 py-4">
                <button
                  type="button"
                  onClick={clearJourney}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  {translate('journeyClear')}
                </button>
              </DrawerFooter>
            )
            : null}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
