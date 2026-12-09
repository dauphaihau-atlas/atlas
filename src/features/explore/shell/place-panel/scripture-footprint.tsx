'use client';

import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import type { ReferenceBookGroup } from './group-references';
import { SectionEyebrow } from './section-eyebrow';

type TestamentCounts = {
  old: number;
  next: number;
};

export function ScriptureFootprint({
  testamentCounts,
  topBooks,
  onShowReferences,
}: {
  testamentCounts: TestamentCounts;
  topBooks: ReferenceBookGroup[];
  onShowReferences: () => void;
}) {
  const translate = useTranslations('Panel');
  const testamentTotal = testamentCounts.old + testamentCounts.next;

  return (
    <section className="flex flex-col gap-2">
      <SectionEyebrow>{translate('overview.footprint')}</SectionEyebrow>
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
        <div className="flex flex-col gap-2">
          <div className="flex h-1.5 overflow-hidden rounded-full bg-muted">
            {testamentCounts.old > 0
              ? (
                <div
                  className="h-full bg-chart-1"
                  style={{ width: `${(testamentCounts.old / testamentTotal) * 100}%` }}
                />
              )
              : null}
            {testamentCounts.next > 0
              ? <div className="h-full flex-1 bg-chart-2" />
              : null}
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px] leading-4 text-muted-foreground">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-chart-1" />
              <span className="truncate">{translate('testaments.old')}</span>
              <span
                className="shrink-0 font-mono"
                title={translate('referencesCount', { count: testamentCounts.old })}
              >
                {testamentCounts.old}
                <span className="sr-only">
                  {' '}
                  {translate('overview.verseUnit', { count: testamentCounts.old })}
                </span>
              </span>
            </span>
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-chart-2" />
              <span className="truncate">{translate('testaments.new')}</span>
              <span
                className="shrink-0 font-mono"
                title={translate('referencesCount', { count: testamentCounts.next })}
              >
                {testamentCounts.next}
                <span className="sr-only">
                  {' '}
                  {translate('overview.verseUnit', { count: testamentCounts.next })}
                </span>
              </span>
            </span>
          </div>
        </div>

        {topBooks.length > 0
          ? (
            <div className="flex flex-col gap-3">
              <p className="text-[11px] leading-4 font-medium text-muted-foreground">
                {translate('overview.topBooks')}
              </p>
              <ul className="flex flex-col gap-3">
                {topBooks.map((book) => (
                  <li key={book.bookId} className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate text-[13px] leading-5 text-foreground">
                        {book.bookName}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] leading-4 text-muted-foreground">
                        {book.verseCount}
                      </span>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-foreground/35"
                        style={{
                          width: `${(book.verseCount / (topBooks[0]?.verseCount ?? 1)) * 100}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )
          : null}

        <button
          type="button"
          onClick={onShowReferences}
          className="inline-flex items-center gap-1.5 rounded-md text-[13px] leading-5 font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {translate('overview.browseReferences')}
          <ArrowRight aria-hidden className="size-3.5" />
        </button>
      </div>
    </section>
  );
}
