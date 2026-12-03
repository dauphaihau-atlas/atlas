'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  useEffect, useMemo, useRef, useState, type ReactNode,
} from 'react';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  useComboboxAnchor,
} from '@shared/components/ui/combobox';
import {
  DrawerClose,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@shared/components/ui/drawer';
import {
  InputGroup,
  InputGroupAddon,
} from '@shared/components/ui/input-group';
import { cn } from '@shared/lib/utils';

import {
  countFilterOptions,
  EMPTY_FILTERS,
  type AtlasFilters,
  type Book,
  type PlaceCategory,
  type PlaceFacets,
  type PlaceFeature,
} from '@/domains/places';

export type FilterPanelProps = {
  open: boolean;
  books: readonly Book[] | undefined;
  places: readonly PlaceFeature[] | undefined;
  facets: PlaceFacets | undefined;
  journeySlugs?: readonly string[];
  appliedFilters: AtlasFilters;
  onApply: (filters: AtlasFilters) => void;
  onReset: () => void;
};

const TESTAMENTS = [
  { value: 'old', label: 'testaments.old' },
  { value: 'new', label: 'testaments.new' },
] as const;

const CONFIDENCES = [
  { value: 'high', label: 'confidenceLevels.high' },
  { value: 'medium', label: 'confidenceLevels.medium' },
  { value: 'low', label: 'confidenceLevels.low' },
  { value: 'uncertain', label: 'confidenceLevels.uncertain' },
] as const;

const CATEGORIES: readonly PlaceCategory[] = ['city', 'region', 'landmark'];

const sectionLabelClassName =
  'text-[13px] leading-5 font-medium text-muted-foreground';

type BookOption = {
  value: string;
  label: string;
  count: number;
};

function optionClassName(pressed: boolean) {
  return cn(
    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors',
    pressed
      ? 'border-primary bg-primary text-primary-foreground'
      : 'border-border bg-background text-foreground hover:bg-muted',
  );
}

function FilterField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <InputGroup className="border-0 bg-transparent shadow-none">
      <InputGroupAddon
        align="block-start"
        className={cn('px-2.5 pt-2.5 pb-1.5', sectionLabelClassName)}
      >
        {label}
      </InputGroupAddon>
      <div className="w-full px-2.5 pb-2.5">{children}</div>
    </InputGroup>
  );
}

export function FilterPanel({
  open,
  books,
  places,
  facets,
  journeySlugs,
  appliedFilters,
  onApply,
}: FilterPanelProps) {
  const translate = useTranslations('Filters');
  const [draft, setDraft] = useState<AtlasFilters>(appliedFilters);
  const previouslyOpen = useRef(false);
  const bookAnchor = useComboboxAnchor();

  useEffect(() => {
    if (open && !previouslyOpen.current) {
      setDraft(appliedFilters);
    }

    previouslyOpen.current = open;
  }, [appliedFilters, open]);

  const journeySet = useMemo(
    () => (journeySlugs ? new Set(journeySlugs) : undefined),
    [journeySlugs],
  );

  const counts = useMemo(
    () => countFilterOptions(places, draft, { facets, journeySlugs: journeySet }),
    [draft, facets, journeySet, places],
  );

  const sortedBooks = useMemo(
    () => [...(books ?? [])].sort((left, right) => left.order - right.order),
    [books],
  );

  const bookOptions = useMemo<BookOption[]>(
    () => [
      {
        value: '',
        label: translate('allBooks'),
        count: counts.total,
      },
      ...sortedBooks.map((book) => ({
        value: book.id,
        label: book.name,
        count: counts.books[book.id] ?? 0,
      })),
    ],
    [counts, sortedBooks, translate],
  );

  if (!open) {
    return null;
  }

  const selectedBook = bookOptions.find(
    (option) => option.value === (draft.bookId ?? ''),
  ) ?? bookOptions[0];

  const setTestament = (testament: AtlasFilters['testament']) => {
    setDraft((previous) => {
      const next = { ...previous };

      if (testament) {
        next.testament = testament;
      }
      else {
        delete next.testament;
      }

      return next;
    });
  };

  const setConfidence = (confidence: AtlasFilters['confidence']) => {
    setDraft((previous) => {
      const next = { ...previous };

      if (confidence) {
        next.confidence = confidence;
      }
      else {
        delete next.confidence;
      }

      return next;
    });
  };

  const setBook = (bookId: string) => {
    setDraft((previous) => {
      const next = { ...previous };

      if (bookId) {
        next.bookId = bookId;
      }
      else {
        delete next.bookId;
      }

      return next;
    });
  };

  const toggleCategory = (category: PlaceCategory) => {
    setDraft((previous) => ({
      ...previous,
      categories: previous.categories.includes(category)
        ? previous.categories.filter((value) => value !== category)
        : [...previous.categories, category],
    }));
  };

  const clearCategories = () => {
    setDraft((previous) => ({ ...previous, categories: [] }));
  };

  const resetDraft = () => {
    setDraft(EMPTY_FILTERS);
  };

  return (
    <>
      <DrawerHeader className="sticky top-0 z-10 flex-row items-center justify-between gap-3 border-b border-border bg-background px-5 py-4 text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
        <DrawerTitle className="font-serif text-2xl leading-tight font-medium tracking-tight text-foreground">
          {translate('title')}
        </DrawerTitle>
        <DrawerClose
          aria-label={translate('close')}
          className="-mt-1 -mr-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X aria-hidden="true" className="size-4" />
        </DrawerClose>
      </DrawerHeader>

      <div className="flex-1 space-y-4 px-5 py-5">
        <FilterField label={translate('testament')}>
          <div
            role="group"
            aria-label={translate('testament')}
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={!draft.testament}
              onClick={() => setTestament(undefined)}
              className={optionClassName(!draft.testament)}
            >
              <span>{translate('all')}</span>
            </button>
            {TESTAMENTS.map((testament) => (
              <button
                key={testament.value}
                type="button"
                aria-pressed={draft.testament === testament.value}
                onClick={() => setTestament(testament.value)}
                className={optionClassName(draft.testament === testament.value)}
              >
                <span>{translate(testament.label)}</span>
              </button>
            ))}
          </div>
        </FilterField>

        <InputGroup className="border-0 bg-transparent shadow-none has-[[data-slot=input-group-control]:focus-visible]:ring-0">
          <InputGroupAddon
            align="block-start"
            className={cn('px-2.5 pt-2.5 pb-1.5', sectionLabelClassName)}
          >
            {translate('book')}
          </InputGroupAddon>
          <div className="w-full px-2.5 pb-1.5">
            <Combobox
              items={bookOptions}
              value={selectedBook}
              onValueChange={(option) => setBook(option?.value ?? '')}
              isItemEqualToValue={(item, value) => item.value === value.value}
              autoHighlight
            >
              <div ref={bookAnchor} className="w-full">
                <ComboboxInput
                  aria-label={translate('book')}
                  className="w-full"
                  onFocus={(event) => event.currentTarget.select()}
                />
              </div>
              <ComboboxContent anchor={bookAnchor} align="start">
                <ComboboxList>
                  {(option: BookOption) => (
                    <ComboboxItem key={option.value || 'all'} value={option}>
                      <span className="flex-1 truncate">{option.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {translate('optionCount', { count: option.count })}
                      </span>
                    </ComboboxItem>
                  )}
                </ComboboxList>
                <ComboboxEmpty className="[&:empty]:py-0">
                  {translate('noBooks')}
                </ComboboxEmpty>
              </ComboboxContent>
            </Combobox>
          </div>
          <InputGroupAddon
            align="block-end"
            className="px-2.5 pt-0 pb-2.5 text-xs leading-5 font-normal"
          >
            {translate('countsNote')}
          </InputGroupAddon>
        </InputGroup>

        <FilterField label={translate('confidence')}>
          <div
            role="group"
            aria-label={translate('confidence')}
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={!draft.confidence}
              onClick={() => setConfidence(undefined)}
              className={optionClassName(!draft.confidence)}
            >
              <span>{translate('anyConfidence')}</span>
            </button>
            {CONFIDENCES.map((confidence) => (
              <button
                key={confidence.value}
                type="button"
                aria-pressed={draft.confidence === confidence.value}
                onClick={() => setConfidence(confidence.value)}
                className={optionClassName(draft.confidence === confidence.value)}
              >
                <span>{translate(confidence.label)}</span>
              </button>
            ))}
          </div>
        </FilterField>

        <FilterField label={translate('placeTypes')}>
          <div
            role="group"
            aria-label={translate('placeTypes')}
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={draft.categories.length === 0}
              onClick={clearCategories}
              className={optionClassName(draft.categories.length === 0)}
            >
              <span>{translate('allTypes')}</span>
            </button>
            {CATEGORIES.map((category) => {
              const pressed = draft.categories.includes(category);

              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => toggleCategory(category)}
                  className={optionClassName(pressed)}
                >
                  <span>{translate(`types.${category}`)}</span>
                </button>
              );
            })}
          </div>
        </FilterField>
      </div>

      <DrawerFooter className="sticky bottom-0 z-10 flex-row items-center justify-between gap-3 border-t border-border bg-background px-5 py-4">
        <button
          type="button"
          onClick={resetDraft}
          className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          {translate('reset')}
        </button>
        <button
          type="button"
          onClick={() => onApply(draft)}
          disabled={counts.total === 0}
          aria-disabled={counts.total === 0}
          className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
        >
          {translate('showPlaces', { count: counts.total })}
        </button>
      </DrawerFooter>
    </>
  );
}
