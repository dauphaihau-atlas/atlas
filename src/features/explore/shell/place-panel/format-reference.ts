import type { Book, Reference } from '@/domains/places';

function formatVerseRange(reference: Reference) {
  return reference.verseEnd === undefined
    ? `${reference.verseStart}`
    : `${reference.verseStart}-${reference.verseEnd}`;
}

export function formatReference(reference: Reference, booksById: Map<string, Book>) {
  const bookName = booksById.get(reference.bookId)?.name ?? reference.bookId;

  return `${bookName} ${reference.chapter}:${formatVerseRange(reference)}`;
}

export function formatAbbreviatedReference(
  reference: Reference,
  booksById: Map<string, Book>,
) {
  const book = booksById.get(reference.bookId);
  const bookAbbreviation = book?.abbreviation ?? reference.bookId;

  return `${bookAbbreviation} ${reference.chapter}:${formatVerseRange(reference)}`;
}
