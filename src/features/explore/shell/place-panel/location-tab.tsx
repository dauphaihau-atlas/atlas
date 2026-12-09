'use client';

import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import {
  CONFIDENCE_ORDER,
  useModernSites,
  type ModernSite,
  type PlaceDetail,
  type PlaceLocale,
  type SelectedPlace,
} from '@/domains/places';
import { Card } from '@/shared/components/ui/card';
import { Separator } from '@/shared/components/ui/separator';

import { ConfidenceBadge } from './confidence-badge';
import { formatCoordinates } from './format-coordinates';
import { LocationAccordions } from './location-accordions';
import { SectionEyebrow } from './section-eyebrow';

const confidenceRank = new Map(
  CONFIDENCE_ORDER.map((confidence, index) => [confidence, index]),
);

const sourceNames: Readonly<Record<string, string>> = {
  'openstreetmap.org': 'OpenStreetMap',
  'wikipedia.org': 'Wikipedia',
  'wikidata.org': 'Wikidata',
};

function coordinateSourceName(site: ModernSite | undefined) {
  const url = site?.source?.url;

  if (!url) {
    return site?.coordSource === 'manual' ? 'Manual' : undefined;
  }

  try {
    const host = new URL(url).hostname.replace(/^www\./u, '');
    const match = Object.entries(sourceNames).find(([domain]) => host.endsWith(domain));

    return match?.[1] ?? 'OpenBible';
  }
  catch {
    return undefined;
  }
}

export function LocationTab({
  place,
  detail,
  locale,
  isLoading,
  isError,
}: {
  place: SelectedPlace;
  detail: PlaceDetail | undefined;
  locale: PlaceLocale;
  isLoading: boolean;
  isError: boolean;
}) {
  const translate = useTranslations('Panel');
  const modernSites = useModernSites(locale);
  const modernSitesById = useMemo(
    () => new Map((modernSites.data ?? []).map((site) => [site.id, site])),
    [modernSites.data],
  );

  if (place.kind !== 'mapped') {
    return (
      <p className="text-sm text-muted-foreground">
        {translate('pendingLocation')}
      </p>
    );
  }

  if (isError) {
    return (
      <p role="alert" className="text-sm text-muted-foreground">
        {translate('loadError')}
      </p>
    );
  }

  if (!detail) {
    return isLoading
      ? <p className="text-sm text-muted-foreground">{translate('loading')}</p>
      : null;
  }

  const identification = place.feature.properties.identification;
  const primarySite = modernSitesById.get(identification.modernSiteId);
  const otherProposals = detail.identifications
    .filter((candidate) => !candidate.primary)
    .sort((left, right) => {
      const rank = (confidenceRank.get(left.confidence) ?? CONFIDENCE_ORDER.length) -
        (confidenceRank.get(right.confidence) ?? CONFIDENCE_ORDER.length);

      if (rank !== 0) {
        return rank;
      }

      return (modernSitesById.get(left.modernSiteId)?.name ?? left.modernSiteId)
        .localeCompare(modernSitesById.get(right.modernSiteId)?.name ?? right.modernSiteId);
    });
  const scoredProposals = otherProposals
    .filter((candidate) => candidate.score?.timeTotal !== undefined)
    .sort((left, right) => (
      (right.score?.timeTotal ?? 0) - (left.score?.timeTotal ?? 0)
      || (modernSitesById.get(left.modernSiteId)?.name ?? left.modernSiteId)
        .localeCompare(modernSitesById.get(right.modernSiteId)?.name ?? right.modernSiteId)
    ));
  const modernSiteFallback = modernSites.isLoading ? translate('loading') : '—';
  const modernSiteName = primarySite?.name;
  const primaryScore = identification.score?.timeTotal ?? identification.score?.bestPathScore;
  const coordinateSource = coordinateSourceName(primarySite);
  const coordinateSourceUrl = primarySite?.source?.url;
  const precisionMeters = primarySite?.precisionMeters;
  const source = detail.source;
  const sourceLicense = source?.license.replace(/-/gu, ' ');
  const sourceLabel = source?.dataset === 'openbible' ? 'OpenBible' : 'Atlas';
  const explanation = detail.identificationCount === 1
    ? translate('location.single')
    : translate('location.multiple', {
      count: detail.identificationCount,
    });

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2" data-testid="modern-identification">
        <SectionEyebrow>{translate('modernIdentification')}</SectionEyebrow>
        <Card className="gap-0 overflow-visible border border-border p-4 ring-0">
          <h3 className="font-serif text-2xl leading-tight font-medium break-words text-foreground">
            {modernSiteName ?? modernSiteFallback}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {explanation}
          </p>

          <Separator className="mt-4" />
          <div className="flex flex-col gap-2 pt-3">
            <div
              data-testid="location-confidence"
              className="flex items-center justify-between gap-3 text-[13px] leading-5"
            >
              <span className="text-muted-foreground">
                {translate('location.confidence')}
              </span>
              <ConfidenceBadge confidence={identification.confidence} compact />
            </div>
            <div
              data-testid="location-coordinates"
              className="flex items-baseline justify-between gap-3 text-[13px] leading-5"
            >
              <span className="text-muted-foreground">
                {translate('coordinates')}
              </span>
              <span className="font-mono text-foreground">
                {formatCoordinates(place.feature.geometry.coordinates)}
              </span>
            </div>
          </div>
        </Card>
      </section>

      {otherProposals.length > 0
        ? (
          <section className="flex flex-col gap-2" data-testid="other-proposals">
            <div className="flex items-baseline justify-between gap-3">
              <SectionEyebrow>{translate('location.otherProposals')}</SectionEyebrow>
              <span className="text-[11px] leading-4 text-muted-foreground">
                {translate('location.alternatives', {
                  count: otherProposals.length,
                })}
              </span>
            </div>
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
              {otherProposals.map((candidate) => (
                <li
                  key={candidate.id}
                  data-testid="candidate"
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <p className="min-w-0 truncate text-[13px] leading-5 font-medium text-foreground">
                    {modernSitesById.get(candidate.modernSiteId)?.name ?? '—'}
                  </p>
                  <span
                    data-testid="candidate-confidence"
                    className="shrink-0"
                  >
                    <ConfidenceBadge confidence={candidate.confidence} compact />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )
        : null}

      <LocationAccordions
        confidence={identification.confidence}
        modernSiteName={modernSiteName ?? modernSiteFallback}
        primaryScore={primaryScore}
        precisionMeters={precisionMeters}
        coordinateSource={coordinateSource}
        coordinateSourceUrl={coordinateSourceUrl}
        scoredCandidates={scoredProposals.map((candidate) => ({
          id: candidate.id,
          name: modernSitesById.get(candidate.modernSiteId)?.name ?? '—',
          score: candidate.score?.timeTotal,
        }))}
      />

      {source
        ? (
          <section className="flex flex-col gap-2" data-testid="location-source">
            <SectionEyebrow>{translate('location.source')}</SectionEyebrow>
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-3">
                {source.url
                  ? (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md text-[13px] leading-5 font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      {translate('location.openSourceRecord')}
                      <ArrowUpRight aria-hidden className="size-3.5" />
                    </a>
                  )
                  : null}
                {detail.externalIds?.wikidata
                  ? (
                    <a
                      href={`https://www.wikidata.org/wiki/${detail.externalIds.wikidata}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md text-[13px] leading-5 font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      Wikidata {detail.externalIds.wikidata}
                      <ArrowUpRight aria-hidden className="size-3.5" />
                    </a>
                  )
                  : null}
              </div>
              <p className="text-[11px] leading-4 text-muted-foreground">
                {sourceLabel} · {sourceLicense}
                {source.datasetRecordId ? ` · ${source.datasetRecordId}` : ''}
              </p>
            </div>
          </section>
        )
        : null}
    </div>
  );
}
