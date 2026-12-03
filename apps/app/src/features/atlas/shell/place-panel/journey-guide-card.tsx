'use client';

import { useTranslations } from 'next-intl';

import type { JourneyGuide } from './types';

export function JourneyGuideCard({ guide }: { guide: JourneyGuide }) {
  const translate = useTranslations('Panel');
  const isFirst = guide.stopIndex === 0;
  const isLast = guide.stopIndex === guide.stopCount - 1;
  const buttonClassName =
    'inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-input bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40';
  const nextButtonClassName =
    'inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-primary bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <div data-testid="journey-guide" className="rounded-xl border border-input bg-muted p-4 shadow-sm">
      <p className="text-[13px] leading-5 font-medium text-muted-foreground">
        {translate('journeyGuide')}
      </p>
      <p className="mt-2 font-serif text-2xl leading-tight font-medium break-words text-foreground">
        {guide.name}
      </p>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-input/60 pt-3">
        <button
          type="button"
          onClick={guide.onPrevious}
          disabled={isFirst}
          className={buttonClassName}
        >
          {translate('previous')}
        </button>
        <p className="min-w-0 flex-1 text-center text-[13px] leading-5 text-muted-foreground">
          {translate('journeyStopsProgress', {
            current: guide.stopIndex + 1,
            total: guide.stopCount,
          })}
        </p>
        <button
          type="button"
          onClick={guide.onNext}
          disabled={isLast}
          className={nextButtonClassName}
        >
          {translate('next')}
        </button>
      </div>
    </div>
  );
}
