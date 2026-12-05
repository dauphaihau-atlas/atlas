'use client';

import { useTranslations } from 'next-intl';

import { cn } from '@shared/lib/utils';

import type { PlaceConfidence } from '@/domains/places';

const confidenceClassName: Record<PlaceConfidence, string> = {
  high: 'border-[#D7B77B]/60 bg-[#D7B77B]/15 text-foreground',
  medium: 'border-border bg-muted text-foreground',
  low: 'border-border bg-transparent text-muted-foreground',
  uncertain: 'border-dashed border-border bg-transparent text-muted-foreground',
};

export function ConfidenceBadge({ confidence }: { confidence: PlaceConfidence }) {
  const translate = useTranslations('Panel');

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        confidenceClassName[confidence],
      )}
    >
      {translate(`confidence.${confidence}`)}
    </span>
  );
}
