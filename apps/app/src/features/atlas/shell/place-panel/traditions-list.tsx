'use client';

import { useTranslations } from 'next-intl';

import type { Tradition } from '@/domains/places';

import { ConfidenceBadge } from './confidence-badge';

export function TraditionsList({
  traditions,
  isLoading,
}: {
  traditions: Tradition[];
  isLoading: boolean;
}) {
  const translate = useTranslations('Panel');

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">{translate('loading')}</p>;
  }

  if (traditions.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">{translate('traditionsEmpty')}</p>
    );
  }

  return (
    <ul className="space-y-2">
      {traditions.map((tradition) => (
        <li
          key={tradition.id}
          className="rounded-lg border border-border bg-background/60 px-3 py-2"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm leading-relaxed font-reading font-medium text-foreground">
              {tradition.claim}
            </p>
            {tradition.confidence
              ? <ConfidenceBadge confidence={tradition.confidence} />
              : null}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{tradition.siteName}</p>
        </li>
      ))}
    </ul>
  );
}
