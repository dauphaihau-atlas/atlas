'use client';

import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import {
  useModernSites,
  type PlaceLocale,
  type SelectedPlace,
} from '@/domains/places';

import { formatCoordinates } from './format-coordinates';
import { SectionLabel } from './section-label';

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

  const modernSiteFallback = modernSites.isLoading ? translate('loading') : '—';
  const modernSiteName = modernSiteNames.get(
    place.feature.properties.identification.modernSiteId,
  );

  return (
    <>
      <div className="space-y-2" data-testid="modern-identification">
        <SectionLabel>{translate('modernIdentification')}</SectionLabel>
        <p
          className={
            modernSiteName
              ? 'text-sm leading-relaxed text-foreground'
              : 'text-sm leading-relaxed text-muted-foreground'
          }
        >
          {modernSiteName ?? modernSiteFallback}
        </p>
      </div>

      <div className="space-y-2" data-testid="location-coordinates">
        <SectionLabel>{translate('coordinates')}</SectionLabel>
        <p className="font-mono text-sm leading-relaxed text-foreground">
          {formatCoordinates(place.feature.geometry.coordinates)}
        </p>
      </div>

      <div className="space-y-5">
        <div className="space-y-2">
          <SectionLabel>{translate('candidates')}</SectionLabel>
          <p className="text-sm leading-relaxed text-foreground">
            {translate('candidatesCount', {
              count: place.feature.properties.identificationCount,
            })}
          </p>
        </div>
        <ul className="space-y-6">
          {place.feature.properties.identifications.map((candidate) => (
            <li key={candidate.id} data-testid="candidate" className="space-y-5">
              <div className="space-y-2">
                <SectionLabel>{translate('statusLabel')}</SectionLabel>
                <p data-testid="candidate-status" className="text-sm leading-relaxed text-foreground">
                  {translate(`status.${candidate.status}`)}
                </p>
              </div>
              <div className="space-y-2">
                <SectionLabel>{translate('confidenceLabel')}</SectionLabel>
                <p
                  data-testid="candidate-confidence"
                  className="text-sm leading-relaxed text-foreground"
                >
                  {translate(`confidenceLevel.${candidate.confidence}`)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
