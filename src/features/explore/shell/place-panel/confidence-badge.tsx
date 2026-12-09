'use client';

import { useTranslations } from 'next-intl';

import { cn } from '@/shared/lib/utils';

import type { PlaceConfidence } from '@/domains/places';

/** Solid swatch matching the map marker color, for legends and key rows. */
export const confidenceDotClassName: Record<PlaceConfidence, string> = {
  high: 'bg-confidence-high',
  medium: 'bg-confidence-medium',
  low: 'bg-confidence-low',
  uncertain: 'bg-confidence-uncertain',
};

const confidenceClassName: Record<PlaceConfidence, string> = {
  high: 'border-confidence-high/40 bg-confidence-high/10 text-foreground',
  medium: 'border-confidence-medium/40 bg-confidence-medium/10 text-foreground',
  low: 'border-confidence-low/40 bg-confidence-low/10 text-foreground',
  uncertain: 'border-dashed border-confidence-uncertain/40 bg-confidence-uncertain/10 text-foreground',
};

export function ConfidenceBadge({
  confidence,
  compact = false,
}: {
  confidence: PlaceConfidence;
  compact?: boolean;
}) {
  const translate = useTranslations('Panel');

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        confidenceClassName[confidence],
      )}
    >
      {translate(`${compact ? 'confidenceLevel' : 'confidence'}.${confidence}`)}
    </span>
  );
}
