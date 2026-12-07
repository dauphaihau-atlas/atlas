import type { BookTestament } from '../books/books-types';

export type PlaceFacet = {
  bookIds: ReadonlySet<string>;
  testaments: ReadonlySet<BookTestament>;
  referenceCount: number;
};

export type PlaceFacets = ReadonlyMap<string, PlaceFacet>;

export type PlaceFacetRecord = {
  bookIds: string[];
  testaments: BookTestament[];
  referenceCount: number;
};

export type PlaceFacetsRecord = Record<string, PlaceFacetRecord>;

const TESTAMENTS: readonly BookTestament[] = ['old', 'new'];

export function toPlaceFacets(
  record: PlaceFacetsRecord | undefined,
): PlaceFacets | undefined {
  if (!record) {
    return undefined;
  }

  return new Map(
    Object.entries(record).map(([slug, facet]) => [
      slug,
      {
        bookIds: new Set(facet.bookIds),
        testaments: new Set(facet.testaments),
        referenceCount: facet.referenceCount,
      },
    ]),
  );
}

export function isPlaceFacetsRecord(value: unknown): value is PlaceFacetsRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  return Object.values(value).every((facet) => {
    if (typeof facet !== 'object' || facet === null) {
      return false;
    }

    const { bookIds, testaments, referenceCount } = facet as {
      bookIds?: unknown;
      testaments?: unknown;
      referenceCount?: unknown;
    };

    return (
      Array.isArray(bookIds)
      && bookIds.every((bookId) => typeof bookId === 'string')
      && Array.isArray(testaments)
      && testaments.every((testament) => TESTAMENTS.includes(testament as BookTestament))
      && typeof referenceCount === 'number'
      && Number.isInteger(referenceCount)
      && referenceCount >= 0
    );
  });
}
