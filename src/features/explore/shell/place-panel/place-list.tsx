'use client';

import { Check, ChevronDown, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  useEffect, useMemo, useRef, useState,
} from 'react';

import { cn } from '@/shared/lib/utils';

import {
  placeTypeLabel,
  useFacets,
  type PlaceFeature,
  type PlaceLocale,
} from '@/domains/places';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { Empty, EmptyDescription } from '@/shared/components/ui/empty';
import { Skeleton } from '@/shared/components/ui/skeleton';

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
  const translateType = useTranslations('PlaceTypes');
  const facets = useFacets().data;
  const [sort, setSort] = useState<PlaceSort>('references');
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focusToken) {
      headingRef.current?.focus();
    }
  }, [focusToken]);

  const sortedPlaces = useMemo(() => {
    const collator = new Intl.Collator(locale, { sensitivity: 'base' });

    return [...(places ?? [])].sort((left, right) => {
      if (sort === 'references') {
        const difference = (facets?.get(right.properties.slug)?.referenceCount ?? 0) -
          (facets?.get(left.properties.slug)?.referenceCount ?? 0);

        if (difference !== 0) {
          return difference;
        }
      }

      return collator.compare(left.properties.name, right.properties.name);
    });
  }, [facets, locale, places, sort]);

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
        <div className="min-w-0 flex-1 flex flex-col gap-1.5">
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
            <DropdownMenuGroup>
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
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {places
        ? (
          <div className="min-h-0 flex-1 overflow-y-auto">
            {sortedPlaces.length === 0
              ? (
                <Empty className="px-4 py-6">
                  <EmptyDescription>{translate('placeListEmpty')}</EmptyDescription>
                </Empty>
              )
              : (
                <ul>
                  {sortedPlaces.map((feature) => {
                    const {
                      slug, name, primaryType, identification,
                    } = feature.properties;
                    const referenceCount = facets?.get(slug)?.referenceCount ?? 0;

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
                              {placeTypeLabel(translateType, primaryType)}
                              <span aria-hidden className="mx-1.5">·</span>
                              {translate(`confidence.${identification.confidence}`)}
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
          <div aria-busy="true" className="flex flex-col gap-3 p-4">
            <Skeleton className="h-6 w-2/3 rounded-md" />
            <Skeleton className="h-4 w-1/3 rounded-md" />
            <Skeleton className="h-6 w-1/2 rounded-md" />
            <Skeleton className="h-4 w-2/5 rounded-md" />
          </div>
        )}
    </div>
  );
}
