import type { Book, BookTestament } from '../books/books-types';
import type { Reference } from '../references/references-types';

export type PlaceFacet = {
  bookIds: ReadonlySet<string>;
  testaments: ReadonlySet<BookTestament>;
};

export type PlaceFacets = ReadonlyMap<string, PlaceFacet>;

type MutableFacet = {
  bookIds: Set<string>;
  testaments: Set<BookTestament>;
};

export function buildPlaceFacets(
  references: readonly Reference[] | undefined,
  books: readonly Book[] | undefined,
): PlaceFacets | undefined {
  if (!references || !books) {
    return undefined;
  }

  const testamentByBookId = new Map(
    books.map((book) => [book.id, book.testament] as const),
  );
  const facets = new Map<string, MutableFacet>();

  for (const reference of references) {
    const testament = testamentByBookId.get(reference.bookId);

    if (!testament) {
      continue;
    }

    for (const slug of reference.placeSlugs) {
      let facet = facets.get(slug);

      if (!facet) {
        facet = { bookIds: new Set(), testaments: new Set() };
        facets.set(slug, facet);
      }

      facet.bookIds.add(reference.bookId);
      facet.testaments.add(testament);
    }
  }

  return facets;
}
