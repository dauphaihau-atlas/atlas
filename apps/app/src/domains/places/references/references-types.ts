export type Reference = {
  id: string;
  bookId: string;
  chapter: number;
  verseStart: number;
  verseEnd?: number;
  placeSlugs: string[];
  journeyIds?: string[];
};

export function isReferenceList(value: unknown): value is Reference[] {
  if (!Array.isArray(value)) {
    return false;
  }

  return value.every((entry) => {
    if (typeof entry !== 'object' || entry === null) {
      return false;
    }

    const {
      id, bookId, chapter, verseStart, verseEnd, placeSlugs, journeyIds,
    } = entry as {
      id?: unknown;
      bookId?: unknown;
      chapter?: unknown;
      verseStart?: unknown;
      verseEnd?: unknown;
      placeSlugs?: unknown;
      journeyIds?: unknown;
    };

    return (
      typeof id === 'string'
      && typeof bookId === 'string'
      && typeof chapter === 'number'
      && Number.isInteger(chapter)
      && typeof verseStart === 'number'
      && Number.isInteger(verseStart)
      && (verseEnd === undefined
        || (typeof verseEnd === 'number' && Number.isInteger(verseEnd)))
      && Array.isArray(placeSlugs)
      && placeSlugs.every((slug) => typeof slug === 'string')
      && (journeyIds === undefined
        || (Array.isArray(journeyIds)
          && journeyIds.every((journeyId) => typeof journeyId === 'string')))
    );
  });
}
