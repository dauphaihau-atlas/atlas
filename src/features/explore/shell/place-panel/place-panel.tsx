'use client';

import { ArrowLeft, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { cn } from '@/shared/lib/utils';

import {
  useBooks,
  usePlaceDetails,
  useReferences,
  type BookTestament,
} from '@/domains/places';
import { Separator } from '@/shared/components/ui/separator';
import { Skeleton } from '@/shared/components/ui/skeleton';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';

import { JourneyGuideCard } from './journey-guide-card';
import { LocationTab } from './location-tab';
import { OverviewTab } from './overview-tab';
import { PlaceList } from './place-list';
import { ReferencesList } from './references-list';
import type { PlacePanelProps } from './types';

export function PlacePanel({
  place,
  places,
  locale,
  journeyGuide,
  onSelectPlace,
  onClose,
  backLabel,
  showListClose = false,
  className,
  focusListToken,
  journeyName,
  onClearJourney,
  journeys,
  onSelectJourney,
  activeJourneyId,
}: PlacePanelProps) {
  const translate = useTranslations('Panel');
  const [tab, setTab] = useState('overview');
  const isOpen = Boolean(place);
  const isMapped = place?.kind === 'mapped';
  const referencesQuery = useReferences(isOpen);
  const booksQuery = useBooks(locale, isOpen);
  const detailQuery = usePlaceDetails(locale, isOpen && place?.kind === 'mapped');

  const slug = place
    ? place.kind === 'mapped'
      ? place.feature.properties.slug
      : place.place.slug
    : undefined;
  const detail = isMapped && slug ? detailQuery.data?.[slug] : undefined;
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
    <div className={cn('flex h-full min-h-0 flex-col bg-surface', className)}>
      {place
        ? (
          <Tabs value={tab} onValueChange={setTab} className="flex min-h-0 flex-1 flex-col gap-0">
            <div className="shrink-0">
              {backLabel
                ? (
                  <div className="px-4 pt-4">
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 rounded-md text-[13px] leading-5 font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      <ArrowLeft aria-hidden className="size-4" />
                      {backLabel}
                    </button>
                  </div>
                )
                : null}
              <div className={cn('flex items-start justify-between gap-3 px-4', backLabel ? 'pt-2' : 'pt-4')}>
                <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                  <p className="text-[13px] leading-5 font-medium text-muted-foreground">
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
                {backLabel
                  ? null
                  : (
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label={translate('close')}
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <X aria-hidden className="size-4" />
                    </button>
                  )}
              </div>
            </div>

            <div
              data-testid="place-panel-scroll"
              className="app-scrollbar min-h-0 flex-1 overflow-y-auto [scrollbar-gutter:stable]"
            >
              {referencesQuery.isError
                ? null
                : (
                  <div className="mx-4 mt-4 border-y border-border">
                    <div className="flex">
                      <div data-testid="stat-references" className="min-w-0 flex-1 py-4 pr-4">
                        {referencesQuery.isLoading
                          ? (
                            <div aria-busy="true" className="flex flex-col gap-2">
                              <Skeleton className="h-9 w-16 rounded-md" />
                              <Skeleton className="h-3 w-24 rounded-md" />
                            </div>
                          )
                          : (
                            <>
                              <p className="font-serif text-4xl leading-none tracking-tight text-foreground">
                                {references.length}
                              </p>
                              <p className="mt-2 text-[13px] leading-5 font-medium text-muted-foreground">
                                {translate('stats.verseReferences', { count: references.length })}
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
                            <div aria-busy="true" className="flex flex-col gap-2">
                              <Skeleton className="h-9 w-12 rounded-md" />
                              <Skeleton className="h-3 w-20 rounded-md" />
                            </div>
                          )
                          : (
                            <>
                              <p className="font-serif text-4xl leading-none tracking-tight text-foreground">
                                {bookCount}
                              </p>
                              <p className="mt-2 text-[13px] leading-5 font-medium text-muted-foreground">
                                {translate('stats.bibleBooks', { count: bookCount })}
                              </p>
                            </>
                          )}
                      </div>
                    </div>
                  </div>
                )}

              <div data-testid="place-panel-tabs" className="sticky top-0 z-10 bg-surface">
                <div className="mx-4 pt-1">
                  <TabsList variant="line" className="w-full justify-start">
                    <TabsTrigger value="overview">{translate('tabs.overview')}</TabsTrigger>
                    <TabsTrigger value="references">{translate('tabs.references')}</TabsTrigger>
                    <TabsTrigger value="location">{translate('tabs.location')}</TabsTrigger>
                  </TabsList>
                  <Separator />
                </div>
              </div>

              {journeyGuide
                ? (
                  <div className="px-4 pt-4 pb-1">
                    <JourneyGuideCard guide={journeyGuide} />
                  </div>
                )
                : null}

              <TabsContent
                value="overview"
                className="p-4"
              >
                <OverviewTab
                  place={place}
                  detail={detail}
                  locale={locale}
                  references={references}
                  books={booksQuery.data ?? []}
                  journeys={journeys}
                  isLoading={referencesQuery.isLoading || booksQuery.isLoading || detailQuery.isLoading}
                  isError={referencesQuery.isError || booksQuery.isError || detailQuery.isError}
                  onShowReferences={() => setTab('references')}
                  onShowLocation={() => setTab('location')}
                  onSelectJourney={onSelectJourney}
                  activeJourneyId={activeJourneyId}
                />
              </TabsContent>

              <TabsContent
                value="references"
                className="flex flex-col gap-3 p-4"
              >
                <ReferencesList
                  references={references}
                  books={booksQuery.data ?? []}
                  locale={locale}
                  isLoading={referencesQuery.isLoading || booksQuery.isLoading}
                  isError={referencesQuery.isError || booksQuery.isError}
                />
              </TabsContent>

              <TabsContent
                value="location"
                className="flex flex-col gap-5 p-4"
              >
                <LocationTab
                  place={place}
                  detail={detail}
                  locale={locale}
                  isLoading={detailQuery.isLoading}
                  isError={detailQuery.isError}
                />
              </TabsContent>
            </div>
          </Tabs>
        )
        : (
          <PlaceList
            places={places}
            locale={locale}
            onSelect={onSelectPlace}
            onClose={onClose}
            showClose={showListClose}
            focusToken={focusListToken}
            journeyName={journeyName}
            onClearJourney={onClearJourney}
          />
        )}
    </div>
  );
}
