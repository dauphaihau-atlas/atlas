'use client';

import { Check, ChevronDown, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  useEffect, useMemo, useRef, useState,
} from 'react';

import { cn } from '@shared/lib/utils';

import {
  useReferences,
  type PlaceFeature,
  type PlaceLocale,
} from '@/domains/places';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';

type PlaceSort = 'references' | 'name';

type PlaceListProps = {
  places: readonly PlaceFeature[] | undefined;
  locale: PlaceLocale;
  onSelect: (slug: string) => void;
  onClose?: () => void;
  showClose?: boolean;
  focusToken?: number;
  journeyName?: string;
  onClearJourney?: () => void;
};

const sortTriggerClassName =
  'inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';
const rowClassName =
  'flex w-full items-center justify-between gap-3 border-b border-border px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none';
const closeButtonClassName =
  'inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground';

export function PlaceList({
  places,
  locale,
  onSelect,
  onClose,
  showClose = false,
  focusToken,
  journeyName,
  onClearJourney,
}: PlaceListProps) {
  const translate = useTranslations('Panel');
  const referencesQuery = useReferences();
  const [sort, setSort] = useState<PlaceSort>('references');
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focusToken) {
      headingRef.current?.focus();
    }
  }, [focusToken]);

  const referenceCounts = useMemo(() => {
    const counts = new Map<string, number>();

    for (const reference of referencesQuery.data ?? []) {
      for (const slug of new Set(reference.placeSlugs)) {
        counts.set(slug, (counts.get(slug) ?? 0) + 1);
      }
    }

    return counts;
  }, [referencesQuery.data]);

  const sortedPlaces = useMemo(() => {
    const collator = new Intl.Collator(locale, { sensitivity: 'base' });

    return [...(places ?? [])].sort((left, right) => {
      if (sort === 'references') {
        const difference = (referenceCounts.get(right.properties.slug) ?? 0) -
          (referenceCounts.get(left.properties.slug) ?? 0);

        if (difference !== 0) {
          return difference;
        }
      }

      return collator.compare(left.properties.name, right.properties.name);
    });
  }, [locale, places, referenceCounts, sort]);

  const sortOptions: { value: PlaceSort; label: string }[] = [
    { value: 'references', label: translate('sortMostReferences') },
    { value: 'name', label: translate('sortNameAsc') },
  ];
  const currentSortLabel = sort === 'references'
    ? translate('sortMostReferences')
    : translate('sortNameAsc');

  return (
    <div data-testid="place-list" className="flex h-full min-h-0 flex-col">
      <div className="flex items-start justify-between gap-3 px-4 pt-4 pb-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          {journeyName
            ? (
              <p className="text-[13px] leading-5 font-medium text-muted-foreground">
                {translate('journeyEyebrow')}
              </p>
            )
            : null}
          <h2
            ref={headingRef}
            tabIndex={-1}
            data-testid="place-list-heading"
            className="min-w-0 font-reading text-3xl leading-tight font-medium tracking-tight break-words text-foreground outline-none"
          >
            {journeyName ?? translate('placeList')}
          </h2>
        </div>
        {journeyName
          ? (
            <button
              type="button"
              onClick={onClearJourney}
              aria-label={translate('closeJourney')}
              data-testid="place-list-close"
              className={closeButtonClassName}
            >
              <X aria-hidden className="size-4" />
            </button>
          )
          : showClose
            ? (
              <button
                type="button"
                onClick={onClose}
                aria-label={translate('close')}
                data-testid="place-list-close"
                className={closeButtonClassName}
              >
                <X aria-hidden className="size-4" />
              </button>
            )
            : null}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 pb-3">
        <p className="text-[13px] leading-5 font-medium text-muted-foreground">
          {translate('sortBy')}
        </p>
        <DropdownMenu>
          <DropdownMenuTrigger type="button" className={sortTriggerClassName}>
            <span className="sr-only">{translate('sortBy')}: </span>
            {currentSortLabel}
            <ChevronDown aria-hidden className="size-4 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            {sortOptions.map((option) => (
              <DropdownMenuItem
                key={option.value}
                onClick={() => setSort(option.value)}
                className="justify-between px-2 py-1.5"
              >
                {option.label}
                {sort === option.value
                  ? <Check aria-hidden className="size-4 text-foreground" />
                  : null}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {places
        ? (
          <div className="min-h-0 flex-1 overflow-y-auto">
            {sortedPlaces.length === 0
              ? (
                <p className="px-4 py-6 text-sm text-muted-foreground">
                  {translate('placeListEmpty')}
                </p>
              )
              : (
                <ul>
                  {sortedPlaces.map((feature) => {
                    const {
                      slug, name, category, identification,
                    } = feature.properties;
                    const referenceCount = referenceCounts.get(slug) ?? 0;

                    return (
                      <li key={slug}>
                        <button
                          type="button"
                          data-testid="place-list-row"
                          data-slug={slug}
                          onClick={() => onSelect(slug)}
                          className={rowClassName}
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block font-reading text-lg leading-tight text-foreground">
                              {name}
                            </span>
                            <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                              {translate(`category.${category}`)}
                              <span aria-hidden className="mx-1.5">·</span>
                              {translate(`confidenceLevel.${identification.confidence}`)}
                            </span>
                          </span>
                          <span className="flex shrink-0 flex-col items-end gap-0.5">
                            <span
                              aria-hidden
                              className={cn(
                                'font-reading text-xl leading-none tracking-tight tabular-nums text-foreground',
                                referenceCount === 0 && 'text-muted-foreground',
                              )}
                            >
                              {referenceCount}
                            </span>
                            <span className="text-[11px] leading-4 text-muted-foreground">
                              {translate('referenceLabel')}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
          </div>
        )
        : (
          <div aria-busy="true" className="space-y-3 p-4">
            <div className="h-6 w-2/3 animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-1/3 animate-pulse rounded-md bg-muted" />
            <div className="h-6 w-1/2 animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-2/5 animate-pulse rounded-md bg-muted" />
          </div>
        )}
    </div>
  );
}
