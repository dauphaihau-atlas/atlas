import type { Book, Reference } from '@/domains/places';

export function formatReference(reference: Reference, booksById: Map<string, Book>) {
  const bookName = booksById.get(reference.bookId)?.name ?? reference.bookId;
  const verses = reference.verseEnd === undefined
    ? `${reference.verseStart}`
    : `${reference.verseStart}-${reference.verseEnd}`;

  return `${bookName} ${reference.chapter}:${verses}`;
}
