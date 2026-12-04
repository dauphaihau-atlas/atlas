import { describe, expect, test } from 'vitest';

import type { Book, Reference } from '@/domains/places';

import { buildVerseUrl } from './verse-url';

function makeBook(overrides: Partial<Book> & Pick<Book, 'id' | 'order'>): Book {
  return {
    name: 'Book',
    abbreviation: 'Bk',
    testament: 'old',
    deuterocanonical: false,
    ...overrides,
  };
}

function makeReference(
  overrides: Partial<Reference> & Pick<Reference, 'bookId' | 'chapter' | 'verseStart'>,
): Reference {
  return {
    id: 'reference',
    placeSlugs: [],
    ...overrides,
  };
}

describe('buildVerseUrl', () => {
  test('links an English verse range to BibleGateway NABRE', () => {
    const book = makeBook({ id: '2-samuel', order: 10 });
    const reference = makeReference({
      bookId: '2-samuel',
      chapter: 6,
      verseStart: 1,
      verseEnd: 17,
    });

    const url = buildVerseUrl(reference, book, 'en');

    expect(url).toContain(`search=${encodeURIComponent('2 Samuel 6:1-17')}`);
    expect(url).toContain('version=NABRE');
  });

  test('links a single English verse without a range', () => {
    const book = makeBook({ id: 'psalms', order: 23 });
    const reference = makeReference({ bookId: 'psalms', chapter: 23, verseStart: 1 });

    const url = buildVerseUrl(reference, book, 'en');

    expect(url).toContain(`search=${encodeURIComponent('Psalms 23:1')}`);
  });

  test('uses the English name override for Song of Songs', () => {
    const book = makeBook({ id: 'song-of-songs', order: 26 });
    const reference = makeReference({ bookId: 'song-of-songs', chapter: 1, verseStart: 1 });

    const url = buildVerseUrl(reference, book, 'en');

    expect(url).toContain(`search=${encodeURIComponent('Song of Songs 1:1')}`);
  });

  test('links a Vietnamese verse to the KPV translation with a verse anchor', () => {
    const book = makeBook({ id: '2-samuel', order: 10 });
    const reference = makeReference({
      bookId: '2-samuel',
      chapter: 6,
      verseStart: 1,
      verseEnd: 17,
    });

    expect(buildVerseUrl(reference, book, 'vi')).toBe(
      'https://i-catholic.org/kinh-thanh/kpv/2-sa-mu-en/6#v1',
    );
  });

  test('maps deuterocanonical books to their KPV slug', () => {
    const book = makeBook({ id: 'sirach', order: 28, deuterocanonical: true });
    const reference = makeReference({ bookId: 'sirach', chapter: 2, verseStart: 1 });

    expect(buildVerseUrl(reference, book, 'vi')).toBe(
      'https://i-catholic.org/kinh-thanh/kpv/huan-ca/2#v1',
    );
  });

  test('returns null for Vietnamese when the book is missing', () => {
    const reference = makeReference({ bookId: '2-samuel', chapter: 6, verseStart: 1 });

    expect(buildVerseUrl(reference, undefined, 'vi')).toBeNull();
  });
});
