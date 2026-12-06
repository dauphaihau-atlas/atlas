'use client';

import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import {
  useModernSites,
  type PlaceLocale,
  type SelectedPlace,
} from '@/domains/places';

import { ConfidenceBadge } from './confidence-badge';
import { formatCoordinates } from './format-coordinates';
import { SectionEyebrow } from './section-eyebrow';

export function LocationTab({
  place,
  locale,
}: {
  place: SelectedPlace;
  locale: PlaceLocale;
}) {
  const translate = useTranslations('Panel');
  const modernSites = useModernSites(locale);
  const modernSiteNames = useMemo(
    () => new Map((modernSites.data ?? []).map((site) => [site.id, site.name])),
    [modernSites.data],
  );

  if (place.kind !== 'mapped') {
    return (
      <p className="text-sm text-muted-foreground">
        {translate('pendingLocation')}
      </p>
    );
  }

  const properties = place.feature.properties;
  const identification = properties.identification;
  const otherProposals = properties.identifications.filter(
    (candidate) => !candidate.primary,
  );
  const modernSiteFallback = modernSites.isLoading ? translate('loading') : '—';
  const modernSiteName = modernSiteNames.get(identification.modernSiteId);
  const source = properties.source;
  const sourceLicense = source?.license.replace(/-/gu, ' ');
  const sourceLabel = source?.dataset === 'openbible' ? 'OpenBible' : 'Elora';
  const explanation = properties.identificationCount === 1
    ? translate('location.single')
    : translate('location.multiple', {
      count: properties.identificationCount,
    });

  return (
    <div className="space-y-6">
      <section className="space-y-2" data-testid="modern-identification">
        <SectionEyebrow>{translate('modernIdentification')}</SectionEyebrow>
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="font-serif text-2xl leading-tight font-medium break-words text-foreground">
            {modernSiteName ?? modernSiteFallback}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {explanation}
          </p>

          <div className="mt-4 space-y-2 border-t border-border pt-3">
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
        </div>
      </section>

      {otherProposals.length > 0
        ? (
          <section className="space-y-2" data-testid="other-proposals">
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
                    {modernSiteNames.get(candidate.modernSiteId) ?? '—'}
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

      {source
        ? (
          <section className="space-y-2" data-testid="location-source">
            <SectionEyebrow>{translate('location.source')}</SectionEyebrow>
            <div className="space-y-1.5">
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
