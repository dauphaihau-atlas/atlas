'use client';

import { Search as SearchIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  useEffect, useId, useMemo, useRef, useState, type KeyboardEvent,
} from 'react';

import { Input } from '@shared/components/ui/input';
import { cn } from '@shared/lib/utils';

import {
  searchPlaces,
  type PendingPlace,
  type PlaceFeatureCollection,
  type PlaceSearchResult,
} from '@/domains/places';

type SearchProps = {
  places: PlaceFeatureCollection | undefined;
  pending: PendingPlace[] | undefined;
  scopeSlugs?: readonly string[];
  onSelect: (result: PlaceSearchResult) => void;
};

export function Search({
  places,
  pending,
  scopeSlugs,
  onSelect,
}: SearchProps) {
  const translate = useTranslations('Header');
  const translatePanel = useTranslations('Panel');
  const listId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const isScoped = scopeSlugs !== undefined;
  const allResults = useMemo(
    () => searchPlaces(query, places?.features, isScoped ? undefined : pending),
    [isScoped, pending, places, query],
  );
  const results = useMemo(
    () => (isScoped
      ? allResults.filter(
        (result) => result.kind === 'mapped' && scopeSlugs?.includes(result.slug),
      )
      : allResults),
    [allResults, isScoped, scopeSlugs],
  );
  const showResults = isOpen && query.trim().length > 0;

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);

    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  function choose(result: PlaceSearchResult | undefined) {
    if (!result) {
      return;
    }

    onSelect(result);
    setQuery('');
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => Math.min(index + 1, results.length - 1));
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, -1));
      return;
    }

    if (event.key === 'Enter' && showResults) {
      event.preventDefault();
      choose(results[activeIndex >= 0 ? activeIndex : 0]);
      return;
    }

    if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative order-last w-full sm:order-none sm:ml-3 sm:w-auto sm:max-w-md sm:flex-1"
    >
      <SearchIcon
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        role="combobox"
        aria-label={translate('searchLabel')}
        aria-expanded={showResults}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          showResults && activeIndex >= 0
            ? `${listId}-${results[activeIndex]?.slug}`
            : undefined
        }
        autoComplete="off"
        placeholder={
          isScoped
            ? translate('searchJourneyPlaceholder')
            : translate('searchPlaceholder')
        }
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(-1);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        className="h-9 w-full rounded-full border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
      />

      {showResults
        ? (
          <div className="absolute inset-x-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg">
            {results.length > 0
              ? (
                <ul id={listId} role="listbox" aria-label={translate('searchLabel')}>
                  {results.map((result, index) => (
                    <li key={result.slug}>
                      <button
                        type="button"
                        id={`${listId}-${result.slug}`}
                        role="option"
                        aria-selected={index === activeIndex}
                        onClick={() => choose(result)}
                        onMouseEnter={() => setActiveIndex(index)}
                        className={cn(
                          'flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors',
                          index === activeIndex
                            ? 'bg-accent text-accent-foreground'
                            : 'text-foreground hover:bg-muted',
                        )}
                      >
                        <span className="truncate font-medium">{result.name}</span>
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
                      </button>
                    </li>
                  ))}
                </ul>
              )
              : (
                <p className="px-2.5 py-2 text-sm text-muted-foreground">
                  {translate('searchNoResults')}
                </p>
              )}
          </div>
        )
        : null}
    </div>
  );
}
