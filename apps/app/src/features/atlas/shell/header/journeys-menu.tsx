'use client';

import { Check, ChevronDown, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, useSyncExternalStore } from 'react';

import { cn } from '@shared/lib/utils';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';

import type { JourneyFeatureCollection } from '@/domains/places';

type JourneysMenuProps = {
  journeys: JourneyFeatureCollection | undefined;
  placeCount: number;
  selectedJourneyId: string | null;
  onSelectJourney: (journeyId: string) => void;
  onClearJourney: () => void;
};

const itemClassName =
  'flex flex-col items-stretch gap-1 rounded-xl px-4 py-3 transition-colors hover:bg-muted focus:bg-accent focus:text-accent-foreground';
const selectedItemClassName =
  'bg-secondary focus:bg-accent';
const nameRowClassName =
  'flex items-start justify-between gap-2 font-sans text-lg leading-tight font-medium text-foreground';
const detailClassName =
  'line-clamp-2 text-xs leading-relaxed text-muted-foreground';
const subscribeToNothing = () => () => {};
const triggerClassName =
  'inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm';

export function JourneysMenu({
  journeys,
  placeCount,
  selectedJourneyId,
  onSelectJourney,
  onClearJourney,
}: JourneysMenuProps) {
  const translate = useTranslations('Header');
  const [open, setOpen] = useState(false);
  const mounted = useSyncExternalStore(subscribeToNothing, () => true, () => false);
  const features = journeys?.features ?? [];
  const isDisabled = features.length === 0;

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
        className="w-[22rem] max-w-[calc(100vw-1.5rem)] p-0"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <h2 className="font-serif text-2xl leading-tight font-medium text-foreground">
            {translate('chooseJourney')}
          </h2>
          <button
            type="button"
            aria-label={translate('closeJourneys')}
            onClick={() => setOpen(false)}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>

        <div className="space-y-1 p-2">
          <DropdownMenuItem
            onClick={onClearJourney}
            className={cn(
              itemClassName,
              !selectedJourneyId && selectedItemClassName,
            )}
          >
            <span className={nameRowClassName}>
              <span>{translate('allPlaces')}</span>
              {selectedJourneyId
                ? null
                : <Check aria-hidden className="mt-1 size-4 shrink-0 text-foreground" />}
            </span>
            <span className={detailClassName}>
              {translate('allPlacesSubtitle', { count: placeCount })}
            </span>
          </DropdownMenuItem>

          {features.map((feature) => {
            const isSelected = selectedJourneyId === feature.properties.id;
            const stopNames = feature.properties.stops
              .map((stop) => stop.name)
              .join(', ');

            return (
              <DropdownMenuItem
                key={feature.properties.id}
                onClick={() => onSelectJourney(feature.properties.id)}
                className={cn(itemClassName, isSelected && selectedItemClassName)}
              >
                <span className={nameRowClassName}>
                  <span>{feature.properties.name}</span>
                  {isSelected
                    ? <Check aria-hidden className="mt-1 size-4 shrink-0 text-foreground" />
                    : null}
                </span>
                <span className={detailClassName}>{stopNames}</span>
              </DropdownMenuItem>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
