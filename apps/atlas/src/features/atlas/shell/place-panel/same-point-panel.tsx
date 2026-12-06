'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { cn } from '@shared/lib/utils';

import {
  useReferences,
  type PlaceFeature,
  type PlaceLocale,
} from '@/domains/places';

type SamePointPanelProps = {
  places: readonly PlaceFeature[];
  locale: PlaceLocale;
  onSelectPlace: (slug: string) => void;
  onClose: () => void;
  className?: string;
};

const rowClassName =
  'flex w-full items-center justify-between gap-3 border-b border-border px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none';
const closeButtonClassName =
  'inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground';

export function SamePointPanel({
  places,
  locale,
  onSelectPlace,
  onClose,
  className,
}: SamePointPanelProps) {
  const translate = useTranslations('Panel');
  const referencesQuery = useReferences();

  const referenceCounts = useMemo(() => {
    const counts = new Map<string, number>();

    for (const reference of referencesQuery.data ?? []) {
      for (const slug of new Set(reference.placeSlugs)) {
        counts.set(slug, (counts.get(slug) ?? 0) + 1);
      }
    }

    return counts;
  }, [referencesQuery.data]);

  const sortedPlaces = useMemo(() => {
    const collator = new Intl.Collator(locale, { sensitivity: 'base' });

    return [...places].sort((left, right) => {
      const difference = (referenceCounts.get(right.properties.slug) ?? 0) -
        (referenceCounts.get(left.properties.slug) ?? 0);

      if (difference !== 0) {
        return difference;
      }

      return collator.compare(left.properties.name, right.properties.name);
    });
  }, [locale, places, referenceCounts]);

  const count = places.length;

  return (
    <div
      data-testid="same-point-panel"
      className={cn('flex h-full min-h-0 flex-col bg-surface', className)}
    >
      <div className="flex shrink-0 items-start justify-between gap-3 px-4 pt-4 pb-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-[13px] leading-5 font-medium text-muted-foreground">
            {translate('samePoint.eyebrow')}
          </p>
          <h2 className="min-w-0 font-reading text-3xl leading-tight font-medium tracking-tight break-words text-foreground">
            {translate('samePoint.title')}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={translate('close')}
          className={closeButtonClassName}
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>

      <p className="shrink-0 border-b border-border px-4 pb-3 text-[13px] leading-5 text-muted-foreground">
        {translate('samePoint.description', { count })}
      </p>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {sortedPlaces.length === 0
          ? (
            <p className="px-4 py-6 text-sm text-muted-foreground">
              {translate('placeListEmpty')}
            </p>
          )
          : (
            <ul>
              {sortedPlaces.map((feature) => {
                const {
                  slug, name, category, identification,
                } = feature.properties;
                const referenceCount = referenceCounts.get(slug) ?? 0;

                return (
                  <li key={slug}>
                    <button
                      type="button"
                      data-testid="same-point-row"
                      data-slug={slug}
                      onClick={() => onSelectPlace(slug)}
                      className={rowClassName}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-reading text-lg leading-tight text-foreground">
                          {name}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                          {translate(`category.${category}`)}
                          <span aria-hidden className="mx-1.5">·</span>
                          {translate(`confidenceLevel.${identification.confidence}`)}
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-0.5">
                        <span
                          aria-hidden
                          className={cn(
                            'font-reading text-xl leading-none tracking-tight tabular-nums text-foreground',
                            referenceCount === 0 && 'text-muted-foreground',
                          )}
                        >
                          {referenceCount}
                        </span>
                        <span className="text-[11px] leading-4 text-muted-foreground">
                          {translate('referenceLabel')}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
      </div>

      <p className="shrink-0 border-t border-border px-4 py-3 text-xs leading-5 text-muted-foreground">
        {translate('samePoint.footer', { count })}
      </p>
    </div>
  );
}
