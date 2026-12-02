'use client';

import { MapPin, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { cn } from '@shared/lib/utils';

import {
  useBooks,
  useReferences,
  useTraditions,
  type BookTestament,
} from '@/domains/places';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/ui/tabs';

import { JourneyGuideCard } from './journey-guide-card';
import { LocationTab } from './location-tab';
import { ReferencesList } from './references-list';
import { SectionLabel } from './section-label';
import { TraditionsList } from './traditions-list';
import type { PlacePanelProps } from './types';

export function PlacePanel({
  place,
  locale,
  isLoading,
  journeyGuide,
  onClose,
  className,
}: PlacePanelProps) {
  const translate = useTranslations('Panel');
  const isOpen = Boolean(place);
  const traditionsQuery = useTraditions(locale, isOpen);
  const referencesQuery = useReferences(isOpen);
  const booksQuery = useBooks(locale, isOpen);

  const slug = place
    ? place.kind === 'mapped'
      ? place.feature.properties.slug
      : place.place.slug
    : undefined;
  const traditions = useMemo(
    () => (traditionsQuery.data ?? []).filter(
      (tradition) => tradition.placeSlug === slug,
    ),
    [slug, traditionsQuery.data],
  );
  const references = useMemo(
    () => (referencesQuery.data ?? []).filter(
      (reference) => reference.placeSlugs.includes(slug ?? ''),
    ),
    [referencesQuery.data, slug],
  );
  const booksById = useMemo(
    () => new Map((booksQuery.data ?? []).map((book) => [book.id, book])),
    [booksQuery.data],
  );
  const bookCount = useMemo(
    () => new Set(references.map((reference) => reference.bookId)).size,
    [references],
  );
  const testaments = useMemo(() => {
    const covered = new Set<BookTestament>();

    for (const reference of references) {
      const testament = booksById.get(reference.bookId)?.testament;

      if (testament) {
        covered.add(testament);
      }
    }

    return covered;
  }, [booksById, references]);
  const testament = testaments.has('old') && testaments.has('new')
    ? 'both'
    : testaments.has('old')
      ? 'old'
      : testaments.has('new')
        ? 'new'
        : undefined;
  const category = place
    ? place.kind === 'mapped'
      ? place.feature.properties.category
      : place.place.category
    : undefined;
  const name = place
    ? place.kind === 'mapped'
      ? place.feature.properties.name
      : place.place.name
    : undefined;

  return (
    <div className={cn('flex h-full min-h-0 flex-col bg-card', className)}>
      {place
        ? (
          <Tabs defaultValue="overview" className="flex min-h-0 flex-1 flex-col gap-0">
            <div className="shrink-0">
              <div className="flex items-start justify-between gap-3 px-4 pt-4">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-xs font-medium tracking-wide text-muted-foreground">
                    {journeyGuide
                      ? (
                        <>
                          <span>
                            {translate('stop', { number: journeyGuide.stopIndex + 1 })}
                          </span>
                          <span aria-hidden className="mx-2">•</span>
                        </>
                      )
                      : null}
                    <span>{translate(`category.${category}`)}</span>
                    {testament && !booksQuery.isLoading && !referencesQuery.isLoading
                      ? (
                        <>
                          <span aria-hidden className="mx-2">•</span>
                          <span>{translate(`testaments.${testament}`)}</span>
                        </>
                      )
                      : null}
                  </p>
                  <h2 className="font-serif text-4xl leading-[1.05] font-medium tracking-tight break-words text-foreground">
                    {name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={translate('close')}
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X aria-hidden className="size-4" />
                </button>
              </div>

              {referencesQuery.isError
                ? null
                : (
                  <div className="mx-4 mt-4 border-y border-border">
                    <div className="flex">
                      <div data-testid="stat-references" className="min-w-0 flex-1 py-4 pr-4">
                        {referencesQuery.isLoading
                          ? (
                            <div aria-busy="true" className="space-y-2">
                              <div className="h-9 w-16 animate-pulse rounded-md bg-muted" />
                              <div className="h-3 w-24 animate-pulse rounded-md bg-muted" />
                            </div>
                          )
                          : (
                            <>
                              <p className="font-serif text-4xl leading-none tracking-tight text-foreground">
                                {references.length}
                              </p>
                              <p className="mt-2 text-[11px] font-medium tracking-[0.12em] text-muted-foreground">
                                {translate('stats.verseReferences')}
                              </p>
                            </>
                          )}
                      </div>
                      <div aria-hidden className="my-5 w-px shrink-0 bg-border" />
                      <div
                        data-testid="stat-books"
                        className="min-w-0 flex-1 py-4 pl-4"
                      >
                        {referencesQuery.isLoading
                          ? (
                            <div aria-busy="true" className="space-y-2">
                              <div className="h-9 w-12 animate-pulse rounded-md bg-muted" />
                              <div className="h-3 w-20 animate-pulse rounded-md bg-muted" />
                            </div>
                          )
                          : (
                            <>
                              <p className="font-serif text-4xl leading-none tracking-tight text-foreground">
                                {bookCount}
                              </p>
                              <p className="mt-2 text-[11px] font-medium tracking-[0.12em] text-muted-foreground">
                                {translate('stats.bibleBooks')}
                              </p>
                            </>
                          )}
                      </div>
                    </div>
                  </div>
                )}

              <div className="mx-4 border-b border-border mt-1">
                <TabsList variant="line" className="w-full justify-start">
                  <TabsTrigger value="overview">{translate('tabs.overview')}</TabsTrigger>
                  <TabsTrigger value="references">{translate('tabs.references')}</TabsTrigger>
                  <TabsTrigger value="location">{translate('tabs.location')}</TabsTrigger>
                </TabsList>
              </div>
            </div>

            {journeyGuide
              ? (
                <div className="shrink-0 px-4 pt-4 pb-1">
                  <JourneyGuideCard guide={journeyGuide} />
                </div>
              )
              : null}

            <TabsContent
              value="overview"
              className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4"
            >
              {place.kind !== 'mapped'
                ? (
                  <p className="text-sm text-muted-foreground">
                    {translate('pendingLocation')}
                  </p>
                )
                : null}

              <div className="space-y-2">
                <SectionLabel>{translate('traditionsTitle')}</SectionLabel>
                <TraditionsList
                  traditions={traditions}
                  isLoading={traditionsQuery.isLoading}
                />
              </div>

              <p className="text-xs leading-5 text-muted-foreground">
                {translate('illustrative')}
              </p>
            </TabsContent>

            <TabsContent
              value="references"
              className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4"
            >
              <ReferencesList
                references={references}
                books={booksQuery.data ?? []}
                isLoading={referencesQuery.isLoading || booksQuery.isLoading}
                isError={referencesQuery.isError || booksQuery.isError}
              />
            </TabsContent>

            <TabsContent
              value="location"
              className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4"
            >
              <LocationTab place={place} locale={locale} />
            </TabsContent>
          </Tabs>
        )
        : (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <h2 className="text-sm font-semibold text-foreground">
                {translate('title')}
              </h2>
            </div>
            {isLoading
              ? (
                <div aria-busy="true" className="space-y-3 p-4">
                  <div className="h-6 w-2/3 animate-pulse rounded-md bg-muted" />
                  <div className="h-4 w-1/3 animate-pulse rounded-md bg-muted" />
                </div>
              )
              : (
                <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <MapPin aria-hidden className="size-5" />
                  </span>
                  <div className="space-y-1.5">
                    <p className="text-sm font-medium text-foreground">
                      {translate('emptyTitle')}
                    </p>
                    <p className="text-sm leading-6 text-muted-foreground">
                      {translate('emptyDescription')}
                    </p>
                  </div>
                </div>
              )}
          </>
        )}
    </div>
  );
}
