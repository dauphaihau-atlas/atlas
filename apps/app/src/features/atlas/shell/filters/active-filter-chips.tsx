'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import {
  hasActiveFilters,
  type AtlasFilters,
  type Book,
  type PlaceCategory,
} from '@/domains/places';

export type ActiveFilterChipsProps = {
  filters: AtlasFilters;
  books: readonly Book[] | undefined;
  onChange: (filters: AtlasFilters) => void;
  onReset: () => void;
};

const CATEGORY_ORDER: readonly PlaceCategory[] = ['city', 'region', 'landmark'];

type ActiveChip = {
  key: string;
  label: string;
  value: string;
  remove: () => void;
};

export function ActiveFilterChips({
  filters,
  books,
  onChange,
  onReset,
}: ActiveFilterChipsProps) {
  const translate = useTranslations('Filters');

  const bookName = useMemo(() => {
    if (!filters.bookId) {
      return undefined;
    }

    return books?.find((book) => book.id === filters.bookId)?.name ?? filters.bookId;
  }, [books, filters.bookId]);

  if (!hasActiveFilters(filters)) {
    return null;
  }

  const chips: ActiveChip[] = [];

  if (filters.testament) {
    chips.push({
      key: 'testament',
      label: translate('testament'),
      value: translate(`testaments.${filters.testament}`),
      remove: () => {
        const next = { ...filters };
        delete next.testament;
        onChange(next);
      },
    });
  }

  if (filters.bookId) {
    chips.push({
      key: 'book',
      label: translate('book'),
      value: bookName ?? filters.bookId,
      remove: () => {
        const next = { ...filters };
        delete next.bookId;
        onChange(next);
      },
    });
  }

  if (filters.confidence) {
    chips.push({
      key: 'confidence',
      label: translate('confidence'),
      value: translate(`confidenceLevels.${filters.confidence}`),
      remove: () => {
        const next = { ...filters };
        delete next.confidence;
        onChange(next);
      },
    });
  }

  for (const category of CATEGORY_ORDER) {
    if (!filters.categories.includes(category)) {
      continue;
    }

    chips.push({
      key: `category-${category}`,
      label: translate('placeTypes'),
      value: translate(`types.${category}`),
      remove: () => onChange({
        ...filters,
        categories: filters.categories.filter((value) => value !== category),
      }),
    });
  }

  return (
    <div
      role="group"
      aria-label={translate('activeFiltersLabel')}
      className="flex flex-wrap items-center gap-2"
    >
      {chips.map((chip) => (
        <span
          key={chip.key}
          data-testid="filter-chip"
          className="inline-flex h-8 items-center gap-1.5 rounded-full py-0 border border-border bg-background pr-1 pl-3 text-xs text-foreground shadow-sm"
        >
          <span className="text-muted-foreground">{chip.label}</span>
          <span
            aria-hidden="true"
            className="h-3 w-px bg-border"
          />
          <span className="font-medium">{chip.value}</span>
          <button
            type="button"
            onClick={chip.remove}
            aria-label={translate('removeFilter', { filter: chip.value })}
            className="inline-flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X aria-hidden="true" className="size-3" />
          </button>
        </span>
      ))}

      <button
        type="button"
        onClick={onReset}
        className="inline-flex h-8 items-center justify-center rounded-full py-0 border border-border bg-background px-4 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
      >
        {translate('reset')}
      </button>
    </div>
  );
}
