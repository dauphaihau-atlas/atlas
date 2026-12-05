import type { Book, Reference } from '@/domains/places';

export type ReferenceChapterGroup = {
  chapter: number;
  label: string;
  references: Reference[];
};

export type ReferenceBookGroup = {
  bookId: string;
  bookName: string;
  order: number;
  verseCount: number;
  chapters: ReferenceChapterGroup[];
};

function compareReferences(left: Reference, right: Reference) {
  return (
    left.chapter - right.chapter
    || left.verseStart - right.verseStart
    || (left.verseEnd ?? left.verseStart) - (right.verseEnd ?? right.verseStart)
    || left.id.localeCompare(right.id)
  );
}

export function groupReferencesByBook(
  references: Reference[],
  booksById: Map<string, Book>,
): ReferenceBookGroup[] {
  const referencesByBook = new Map<string, Reference[]>();

  for (const reference of references) {
    const existing = referencesByBook.get(reference.bookId);

    if (existing) {
      existing.push(reference);
    }
    else {
      referencesByBook.set(reference.bookId, [reference]);
    }
  }

  return [...referencesByBook.entries()]
    .map(([bookId, bookReferences]) => {
      const book = booksById.get(bookId);
      const bookName = book?.name ?? bookId;
      const referencesByChapter = new Map<number, Reference[]>();

      for (const reference of bookReferences) {
        const existing = referencesByChapter.get(reference.chapter);

        if (existing) {
          existing.push(reference);
        }
        else {
          referencesByChapter.set(reference.chapter, [reference]);
        }
      }

      return {
        bookId,
        bookName,
        order: book?.order ?? Number.MAX_SAFE_INTEGER,
        verseCount: bookReferences.length,
        chapters: [...referencesByChapter.entries()]
          .map(([chapter, chapterReferences]) => ({
            chapter,
            label: `${bookName} ${chapter}`,
            references: [...chapterReferences].sort(compareReferences),
          }))
          .sort((left, right) => left.chapter - right.chapter),
      };
    })
    .sort(
      (left, right) =>
        left.order - right.order || left.bookName.localeCompare(right.bookName),
    );
}
