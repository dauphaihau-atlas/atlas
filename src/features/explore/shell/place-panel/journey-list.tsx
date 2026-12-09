'use client';

import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import type { JourneyFeature } from '@/domains/places';

import { SectionEyebrow } from './section-eyebrow';

export function JourneyList({
  journeys,
  slug,
  onSelectJourney,
}: {
  journeys: JourneyFeature[];
  slug: string;
  onSelectJourney: (journeyId: string) => void;
}) {
  const translate = useTranslations('Panel');

  return (
    <section className="flex flex-col gap-2">
      <SectionEyebrow>{translate('overview.journeys')}</SectionEyebrow>
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {journeys.map((journey) => {
          const stopIndex = journey.properties.stops.findIndex(
            (stop) => stop.slug === slug,
          );

          return (
            <li key={journey.properties.id}>
              <button
                type="button"
                onClick={() => onSelectJourney(journey.properties.id)}
                className="group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] leading-5 font-medium text-foreground">
                    {journey.properties.name}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[11px] leading-4 text-muted-foreground">
                    <span className="truncate">{journey.properties.eraName}</span>
                    <span aria-hidden>•</span>
                    <span className="shrink-0">
                      {translate('overview.journeyStop', {
                        current: stopIndex + 1,
                        total: journey.properties.stops.length,
                      })}
                    </span>
                  </span>
                </span>
                <ChevronRight
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
