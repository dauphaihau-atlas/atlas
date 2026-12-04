import type { Book, Reference } from '@/domains/places';

/**
 * Vietnamese book slugs used by i-catholic.org's KPV 2011 translation,
 * indexed by `Book.order - 1` (the fixed 73-book Catholic canon).
 */
const KPV_SLUGS: readonly string[] = [
  'sang-the',
  'xuat-hanh',
  'le-vi',
  'dan-so',
  'de-nhi-luat',
  'gio-sue',
  'thu-lanh',
  'rut',
  '1-sa-mu-en',
  '2-sa-mu-en',
  '1-vua',
  '2-vua',
  '1-su-bien-nien',
  '2-su-bien-nien',
  'et-ra',
  'no-khe-mi-a',
  'to-bi-a',
  'giu-di-tha',
  'et-te',
  '1-ma-ca-be',
  '2-ma-ca-be',
  'giop',
  'thanh-vinh',
  'cham-ngon',
  'giang-vien',
  'diem-ca',
  'khon-ngoan',
  'huan-ca',
  'i-sai-a',
  'gie-re-mi-a',
  'ai-ca',
  'ba-ruc',
  'e-de-ki-en',
  'da-ni-en',
  'ho-se',
  'gio-en',
  'a-mot',
  'o-va-di-a',
  'gio-na',
  'mi-kha',
  'na-khum',
  'kha-ba-cuc',
  'xo-pho-ni-a',
  'khac-gai',
  'da-ca-ri-a',
  'ma-la-khi',
  'mat-theu',
  'mac-co',
  'lu-ca',
  'gio-an',
  'cong-vu-tong-do',
  'ro-ma',
  '1-co-rin-to',
  '2-co-rin-to',
  'ga-lat',
  'e-phe-xo',
  'phi-lip-phe',
  'co-lo-xe',
  '1-the-xa-lo-ni-ca',
  '2-the-xa-lo-ni-ca',
  '1-ti-mo-the',
  '2-ti-mo-the',
  'ti-to',
  'phi-le-mon',
  'hip-ri',
  'gia-co-be',
  '1-phe-ro',
  '2-phe-ro',
  '1-gio-an',
  '2-gio-an',
  '3-gio-an',
  'giu-da',
  'khai-huyen',
];

const ENGLISH_BOOK_OVERRIDES: Readonly<Record<string, string>> = {
  'song-of-songs': 'Song of Songs',
};

function formatVerseRange(reference: Reference) {
  return reference.verseEnd === undefined
    ? `${reference.verseStart}`
    : `${reference.verseStart}-${reference.verseEnd}`;
}

function toEnglishBookName(bookId: string) {
  const override = ENGLISH_BOOK_OVERRIDES[bookId];

  if (override !== undefined) {
    return override;
  }

  return bookId
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Opens the passage on the Bible edition for the given locale.
 *
 * i-catholic only supports a single-verse anchor, so Vietnamese links point
 * at the first verse rather than a span.
 */
export function buildVerseUrl(
  reference: Reference,
  book: Book | undefined,
  locale: 'en' | 'vi',
): string | null {
  if (locale === 'vi') {
    if (book === undefined) {
      return null;
    }

    const slug = KPV_SLUGS[book.order - 1];

    if (slug === undefined) {
      return null;
    }

    return `https://i-catholic.org/kinh-thanh/kpv/${slug}/${reference.chapter}#v${reference.verseStart}`;
  }

  const bookName = toEnglishBookName(book?.id ?? reference.bookId);

  if (bookName.length === 0) {
    return null;
  }

  const query = `${bookName} ${reference.chapter}:${formatVerseRange(reference)}`;

  return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(query)}&version=NABRE`;
}
