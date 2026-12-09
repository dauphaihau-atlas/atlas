'use client';

import { ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useMemo, useState } from 'react';

import type { Book, PlaceLocale, Reference } from '@/domains/places';
import { Card } from '@/shared/components/ui/card';

import { formatAbbreviatedReference } from './format-reference';
import { groupReferencesByBook, type ReferenceBookGroup } from './group-references';
import { buildVerseUrl } from './verse-url';

function BookReferenceCard({
  group,
  booksById,
  locale,
  isExpanded,
  onToggle,
}: {
  group: ReferenceBookGroup;
  booksById: Map<string, Book>;
  locale: PlaceLocale;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const translate = useTranslations('Panel');
  const panelId = useId();

  return (
    <li>
      <Card className="gap-0 overflow-visible border border-border py-0 ring-0">
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
        >
          <span className="text-base font-semibold text-foreground">
            {group.bookName}
          </span>
          <span className="flex items-center gap-2">
            <span className="text-[13px] leading-5 font-medium text-muted-foreground">
              {translate('referencesCount', { count: group.verseCount })}
            </span>
            {isExpanded
              ? (
                <ChevronUp
                  aria-hidden
                  className="size-4 text-muted-foreground"
                />
              )
              : (
                <ChevronDown
                  aria-hidden
                  className="size-4 text-muted-foreground"
                />
              )}
          </span>
        </button>

        <div id={panelId} hidden={!isExpanded} className="flex flex-col gap-4 px-4 pb-4">
          {group.chapters.map((chapter) => (
            <div key={chapter.chapter} className="flex flex-col gap-2">
              <p className="text-[13px] leading-5 font-medium text-muted-foreground">
                {chapter.label}
              </p>
              <ul className="flex flex-wrap gap-2">
                {chapter.references.map((reference) => {
                  const book = booksById.get(reference.bookId);
                  const url = buildVerseUrl(reference, book, locale);
                  const label = formatAbbreviatedReference(reference, booksById);

                  if (url) {
                    return (
                      <li
                        key={reference.id}
                        className="rounded-md border border-border bg-card"
                      >
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={translate('openReference', { reference: label })}
                          className="block rounded-md px-2 py-1 text-sm leading-relaxed font-reading text-foreground transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                        >
                          {label}
                        </a>
                      </li>
                    );
                  }

                  return (
                    <li
                      key={reference.id}
                      className="rounded-md border border-border bg-card px-2 py-1 text-sm leading-relaxed font-reading text-foreground"
                    >
                      {label}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </Card>
    </li>
  );
}

export function ReferencesList({
  references,
  books,
  locale,
  isLoading,
  isError,
}: {
  references: Reference[];
  books: Book[];
  locale: PlaceLocale;
  isLoading: boolean;
  isError: boolean;
}) {
  const translate = useTranslations('Panel');
  const booksById = useMemo(
    () => new Map(books.map((book) => [book.id, book])),
    [books],
  );
  const groups = useMemo(
    () => groupReferencesByBook(references, booksById),
    [booksById, references],
  );
  const [collapsedBookIds, setCollapsedBookIds] = useState<Set<string>>(
    () => new Set(),
  );

  const toggleBook = (bookId: string) => {
    setCollapsedBookIds((current) => {
      const next = new Set(current);

      if (next.has(bookId)) {
        next.delete(bookId);
      }
      else {
        next.add(bookId);
      }

      return next;
    });
  };

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">{translate('loading')}</p>;
  }

  if (isError) {
    return (
      <p role="alert" className="text-sm text-muted-foreground">
        {translate('loadError')}
      </p>
    );
  }

  if (groups.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">{translate('referencesEmpty')}</p>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {groups.map((group) => (
        <BookReferenceCard
          key={group.bookId}
          group={group}
          booksById={booksById}
          locale={locale}
          isExpanded={!collapsedBookIds.has(group.bookId)}
          onToggle={() => toggleBook(group.bookId)}
        />
      ))}
    </ul>
  );
}
