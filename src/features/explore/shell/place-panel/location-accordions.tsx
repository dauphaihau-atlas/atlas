'use client';

import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/shared/components/ui/accordion';

import type { PlaceConfidence } from '@/domains/places';

import { SectionEyebrow } from './section-eyebrow';

export type ScoredCandidate = {
  id: string;
  name: string;
  score?: number;
};

export function LocationAccordions({
  confidence,
  modernSiteName,
  primaryScore,
  precisionMeters,
  coordinateSource,
  coordinateSourceUrl,
  scoredCandidates,
}: {
  confidence: PlaceConfidence;
  modernSiteName: string;
  primaryScore?: number;
  precisionMeters?: number;
  coordinateSource?: string;
  coordinateSourceUrl?: string;
  scoredCandidates: ScoredCandidate[];
}) {
  const translate = useTranslations('Panel');

  return (
    <Accordion className="rounded-xl border border-border bg-card px-4">
      <AccordionItem value="chosen" data-testid="location-chosen">
        <AccordionTrigger>{translate('location.howChosen')}</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-7">
          <div className="flex flex-col gap-0">
            <SectionEyebrow className="leading-none">{translate('location.identificationChain')}</SectionEyebrow>
            <p className="text-[13px] leading-none font-medium text-foreground -mt-1">
              {modernSiteName}
            </p>
            {primaryScore !== undefined
              ? (
                <p className="-mt-1 text-[11px] leading-none text-muted-foreground">
                  {translate('location.identificationScore', { score: primaryScore })}
                </p>
              )
              : null}
          </div>

          <div className="flex flex-col gap-0">
            <SectionEyebrow className="leading-none">{translate('location.mapPointRole')}</SectionEyebrow>
            <p className="text-[13px] leading-none text-foreground -mt-1">
              {translate('location.mappedPoint')}
            </p>
            <p className="-mt-0.5 text-[11px] leading-4 text-muted-foreground">
              {translate('location.mapPointRoleDescription')}
            </p>
          </div>

          <div className="flex flex-col gap-0">
            <SectionEyebrow className="leading-none">{translate('location.coordinatePrecision')}</SectionEyebrow>
            <p className="text-[13px] leading-none text-foreground -mt-1">
              {precisionMeters !== undefined
                ? translate('location.precisionMeters', {
                  meters: Math.round(precisionMeters),
                })
                : translate('location.notSpecified')}
            </p>
            <p className="-mt-0.5 text-[11px] leading-4 text-muted-foreground">
              {translate('location.coordinatePrecisionDescription')}
            </p>
          </div>

          <div className="flex flex-col gap-0">
            <SectionEyebrow className="leading-none">{translate('location.coordinateSource')}</SectionEyebrow>
            {coordinateSourceUrl
              ? (
                <a
                  href={coordinateSourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md text-[13px] leading-none font-medium text-foreground -mt-1 underline-offset-4 hover:text-primary hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  {coordinateSource ?? 'OpenBible'}
                  <ArrowUpRight aria-hidden className="size-3.5" />
                </a>
              )
              : (
                <p className="text-[13px] leading-none text-muted-foreground -mt-1">
                  {coordinateSource ?? translate('location.notSpecified')}
                </p>
              )}
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="scoring" data-testid="location-scoring">
        <AccordionTrigger>{translate('location.confidenceScoring')}</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <p className="font-serif text-3xl leading-none font-medium text-foreground">
              {primaryScore ?? '—'}
              <span className="ml-2 font-sans text-sm font-normal text-muted-foreground">
                ({translate(`confidence.${confidence}`)})
              </span>
            </p>
            <p className="-mt-0.5 text-[11px] leading-4 text-muted-foreground">
              {translate('location.mappedLocationScore')}
            </p>
            <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
              {translate('location.scoringExplanation')}
            </p>
          </div>

          {scoredCandidates.length > 0
            ? (
              <div className="flex flex-col gap-1">
                <SectionEyebrow className="leading-none">{translate('location.candidateScores')}</SectionEyebrow>
                <ul className="divide-y divide-border border-t border-border">
                  {scoredCandidates.map((candidate) => (
                    <li
                      key={candidate.id}
                      className="flex items-center justify-between gap-3 py-2 text-[12px]"
                    >
                      <span className="min-w-0 truncate text-foreground">
                        {candidate.name}
                      </span>
                      <span className="shrink-0 font-mono text-muted-foreground">
                        {candidate.score}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )
            : null}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
