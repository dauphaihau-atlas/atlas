'use client';

import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import {
  useModernSites,
  type Book,
  type JourneyFeatureCollection,
  type PlaceDetail,
  type PlaceLocale,
  type Reference,
  type SelectedPlace,
} from '@/domains/places';
import { Card } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';

import { ConfidenceBadge } from './confidence-badge';
import { formatAbbreviatedReference } from './format-reference';
import { groupReferencesByBook } from './group-references';
import { JourneyList } from './journey-list';
import { ModernSitePhoto, ModernSitePhotoCredit } from './modern-site-photo';
import { SectionEyebrow } from './section-eyebrow';
import { ScriptureFootprint } from './scripture-footprint';
import { buildVerseUrl } from './verse-url';

type OverviewTabProps = {
  place: SelectedPlace;
  detail: PlaceDetail | undefined;
  locale: PlaceLocale;
  references: Reference[];
  books: Book[];
  journeys: JourneyFeatureCollection | undefined;
  isLoading: boolean;
  isError: boolean;
  onShowReferences: () => void;
  onShowLocation: () => void;
  onSelectJourney: (journeyId: string) => void;
  activeJourneyId?: string;
};

const TOP_BOOK_COUNT = 4;
const MAX_JOURNEYS = 4;

export function OverviewTab({
  place,
  detail,
  locale,
  references,
  books,
  journeys,
  isLoading,
  isError,
  onShowReferences,
  onShowLocation,
  onSelectJourney,
  activeJourneyId,
}: OverviewTabProps) {
  const translate = useTranslations('Panel');
  const modernSitesQuery = useModernSites(locale);
  const booksById = useMemo(
    () => new Map(books.map((book) => [book.id, book])),
    [books],
  );
  const modernSitesById = useMemo(
    () => new Map(
      (modernSitesQuery.data ?? []).map((site) => [site.id, site]),
    ),
    [modernSitesQuery.data],
  );
  const groups = useMemo(
    () => groupReferencesByBook(references, booksById),
    [booksById, references],
  );
  const topBooks = useMemo(
    () => [...groups]
      .sort((left, right) => right.verseCount - left.verseCount || left.order - right.order)
      .slice(0, TOP_BOOK_COUNT),
    [groups],
  );
  const testamentCounts = useMemo(() => {
    let old = 0;
    let next = 0;

    for (const reference of references) {
      const testament = booksById.get(reference.bookId)?.testament;

      if (testament === 'old') {
        old += 1;
      }
      else if (testament === 'new') {
        next += 1;
      }
    }

    return { old, next };
  }, [booksById, references]);
  const testamentTotal = testamentCounts.old + testamentCounts.next;
  const bookCount = useMemo(
    () => new Set(references.map((reference) => reference.bookId)).size,
    [references],
  );
  const slug = place.kind === 'mapped'
    ? place.feature.properties.slug
    : place.place.slug;
  const matchingJourneys = useMemo(
    () => (journeys?.features ?? [])
      .filter((journey) => journey.properties.stops.some((stop) => stop.slug === slug))
      .sort(
        (left, right) =>
          left.properties.eraOrder - right.properties.eraOrder
          || left.properties.order - right.properties.order,
      )
      .slice(0, MAX_JOURNEYS),
    [journeys, slug],
  );
  const isMapped = place.kind === 'mapped';
  const identification = isMapped ? place.feature.properties.identification : undefined;
  const identificationCount = isMapped ? detail?.identificationCount ?? 0 : 0;
  const biblicalContext = isMapped ? detail?.biblicalContext : undefined;
  const fallbackSiteName = isMapped
    ? place.feature.properties.name
    : place.place.name;
  const primarySite = identification
    ? modernSitesById.get(identification.modernSiteId)
    : undefined;
  const modernSiteName = primarySite?.name;
  const keyReferences = useMemo(() => {
    if (place.kind !== 'mapped') {
      return [];
    }

    const referencesById = new Map(references.map((reference) => [reference.id, reference]));

    return (detail?.keyReferenceIds ?? [])
      .map((referenceId) => referencesById.get(referenceId))
      .filter((reference): reference is Reference => reference !== undefined);
  }, [detail, place, references]);

  if (isError) {
    return (
      <p role="alert" className="text-sm text-muted-foreground">
        {translate('loadError')}
      </p>
    );
  }

  if (isLoading) {
    return (
      <div aria-busy="true" className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full rounded-md" />
          <Skeleton className="h-4 w-4/5 rounded-md" />
        </div>
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-52 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {isMapped
        ? null
        : (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {translate('pendingLocation')}
          </p>
        )}

      <div className="-mt-2 border-b border-border">
        <div className="flex">
          <div data-testid="stat-references" className="min-w-0 flex-1 pt-2 pb-4 pr-4">
            <p className="font-serif text-4xl leading-none tracking-tight text-foreground">
              {references.length}
            </p>
            <p className="mt-2 text-[13px] leading-5 font-medium text-muted-foreground">
              {translate('stats.verseReferences', { count: references.length })}
            </p>
          </div>
          <div aria-hidden className="my-3 w-px shrink-0 bg-border" />
          <div data-testid="stat-books" className="min-w-0 flex-1 pt-2 pb-4 pl-4">
            <p className="font-serif text-4xl leading-none tracking-tight text-foreground">
              {bookCount}
            </p>
            <p className="mt-2 text-[13px] leading-5 font-medium text-muted-foreground">
              {translate('stats.bibleBooks', { count: bookCount })}
            </p>
          </div>
        </div>
      </div>

      {identification
        ? (
          <section className="flex flex-col gap-2" data-testid="overview-modern-site">
            <SectionEyebrow>{translate('overview.onTheMap')}</SectionEyebrow>
            <Card className="group relative gap-0 overflow-hidden border border-border p-0 ring-0 transition-colors hover:bg-muted">
              <button
                type="button"
                onClick={onShowLocation}
                aria-label={translate('overview.openModernSite', {
                  name: modernSiteName ?? fallbackSiteName,
                })}
                className="absolute inset-0 z-20 rounded-xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset focus-visible:outline-none"
              />
              <ModernSitePhoto
                image={primarySite?.image}
                placeName={modernSiteName ?? fallbackSiteName}
                locale={locale}
                isLoading={modernSitesQuery.isLoading}
              />
              <div className="pointer-events-none relative z-30 flex flex-col gap-1 p-4">
                {primarySite?.image
                  ? (
                    <ModernSitePhotoCredit
                      image={primarySite.image}
                      className="pointer-events-auto mb-2"
                    />
                  )
                  : null}
                <span className="block font-serif text-2xl leading-tight font-medium break-words text-foreground">
                  {modernSiteName ??
                    (modernSitesQuery.isLoading ? translate('loading') : fallbackSiteName)}
                </span>
                <span className="mt-2 flex items-center gap-2">
                  <ConfidenceBadge confidence={identification.confidence} />
                  <span className="min-w-0 flex-1 text-[13px] leading-5 text-muted-foreground">
                    {translate('candidatesCount', { count: identificationCount })}
                  </span>
                  <ChevronRight
                    aria-hidden
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </div>
            </Card>
          </section>
        )
        : null}

      {biblicalContext
        ? (
          <section className="flex flex-col gap-3" data-testid="biblical-context">
            <SectionEyebrow>{translate('overview.biblicalContext')}</SectionEyebrow>
            <p className="font-reading text-[15px] leading-7 text-foreground">
              {biblicalContext}
            </p>
            {keyReferences.length > 0
              ? (
                <div className="flex flex-wrap gap-2">
                  {keyReferences.map((reference) => {
                    const label = formatAbbreviatedReference(reference, booksById);
                    const url = buildVerseUrl(reference, booksById.get(reference.bookId), locale);

                    return url
                      ? (
                        <a
                          key={reference.id}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={translate('openReference', { reference: label })}
                          className="rounded-md border border-border bg-card px-2.5 py-1 font-reading text-sm leading-relaxed text-foreground transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                        >
                          {label}
                        </a>
                      )
                      : (
                        <span
                          key={reference.id}
                          className="rounded-md border border-border bg-card px-2.5 py-1 font-reading text-sm leading-relaxed text-foreground"
                        >
                          {label}
                        </span>
                      );
                  })}
                </div>
              )
              : null}
          </section>
        )
        : references.length === 0
          ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {translate('overview.empty')}
            </p>
          )
          : null}

      {isMapped && testamentTotal > 0
        ? (
          <ScriptureFootprint
            testamentCounts={testamentCounts}
            topBooks={topBooks}
            onShowReferences={onShowReferences}
          />
        )
        : null}

      {!activeJourneyId && matchingJourneys.length > 0
        ? (
          <JourneyList
            journeys={matchingJourneys}
            slug={slug}
            onSelectJourney={onSelectJourney}
          />
        )
        : null}
    </div>
  );
}
