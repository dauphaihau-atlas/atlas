'use client';

import {
  Check,
  ChevronDown,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  useMemo, useState, useSyncExternalStore,
} from 'react';

import { cn } from '@shared/lib/utils';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';

import type {
  JourneyFeature,
  JourneyFeatureCollection,
} from '@/domains/places';

type JourneysMenuProps = {
  journeys: JourneyFeatureCollection | undefined;
  selectedJourneyId: string | null;
  onSelectJourney: (journeyId: string) => void;
};

type EraGroup = {
  eraId: string;
  eraName: string;
  eraOrder: number;
  journeys: JourneyFeature[];
};

const itemClassName =
  'flex flex-col items-stretch gap-1 rounded-xl px-4 py-3 transition-colors hover:bg-muted focus:bg-accent focus:text-accent-foreground';
const selectedItemClassName =
  'bg-secondary focus:bg-accent';
const nameRowClassName =
  'flex items-start justify-between gap-2 font-sans text-lg leading-tight font-medium text-foreground';
const detailClassName =
  'truncate text-xs leading-relaxed text-muted-foreground';
const subscribeToNothing = () => () => {};
const triggerClassName =
  'inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm';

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
}: JourneysMenuProps) {
  const translate = useTranslations('Header');
  const [open, setOpen] = useState(false);
  const mounted = useSyncExternalStore(subscribeToNothing, () => true, () => false);
  const features = useMemo(() => journeys?.features ?? [], [journeys]);
  const isDisabled = features.length === 0;
  const groups = useMemo(() => groupJourneys(features), [features]);

  // Render a non-interactive trigger during SSR/first hydration. The async
  // journey data is absent on the server, and Base UI's disabled attribute
  // does not hydrate consistently; the real menu mounts after hydration.
  if (!mounted) {
    return (
      <button type="button" disabled aria-label={translate('journeys')} className={triggerClassName}>
        {translate('journeys')}
        <ChevronDown aria-hidden className="size-4 text-muted-foreground" />
      </button>
    );
  }

  function closeMenu() {
    setOpen(false);
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        type="button"
        disabled={isDisabled}
        aria-label={translate('journeys')}
        className={triggerClassName}
      >
        {translate('journeys')}
        <ChevronDown aria-hidden className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-[24rem] max-w-[calc(100vw-1.5rem)] overflow-hidden p-0"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-6 py-4">
          <h2 className="font-serif text-2xl leading-tight font-medium text-foreground">
            {translate('chooseJourney')}
          </h2>
          <button
            type="button"
            aria-label={translate('closeJourneys')}
            onClick={closeMenu}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>

        <div className="max-h-[max(4rem,min(30rem,calc(var(--available-height)-7rem)))] overflow-y-auto p-2 pt-1">
          {groups.map((group) => (
            <DropdownMenuGroup key={group.eraId} className="pb-6 last:pb-0">
              <DropdownMenuLabel className="sticky -top-1 z-10 -mx-2 block bg-popover px-6 py-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                {group.eraName}
              </DropdownMenuLabel>
              {group.journeys.map((journey) => {
                const isSelected = selectedJourneyId === journey.properties.id;

                return (
                  <DropdownMenuItem
                    key={journey.properties.id}
                    onClick={() => onSelectJourney(journey.properties.id)}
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
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuGroup>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
