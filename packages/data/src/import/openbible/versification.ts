import mapping from './versification/eng-to-org.json';

/**
 * OpenBible stores ESV-style OSIS references. NABRE follows the
 * original/Hebrew versification (superscriptions counted, cross-chapter
 * shifts), so references are mapped through the Paratext `eng` -> `org`
 * mapping from ubsicap/versification_json (MIT).
 */
const VERSIFICATION_BOOK_CODES: Readonly<Record<string, string>> = {
  Gen: 'GEN',
  Exod: 'EXO',
  Lev: 'LEV',
  Num: 'NUM',
  Deut: 'DEU',
  Josh: 'JOS',
  Judg: 'JDG',
  Ruth: 'RUT',
  '1Sam': '1SA',
  '2Sam': '2SA',
  '1Kgs': '1KI',
  '2Kgs': '2KI',
  '1Chr': '1CH',
  '2Chr': '2CH',
  Ezra: 'EZR',
  Neh: 'NEH',
  Esth: 'EST',
  Job: 'JOB',
  Ps: 'PSA',
  Prov: 'PRO',
  Eccl: 'ECC',
  Song: 'SNG',
  Isa: 'ISA',
  Jer: 'JER',
  Lam: 'LAM',
  Ezek: 'EZK',
  Dan: 'DAN',
  Hos: 'HOS',
  Joel: 'JOL',
  Amos: 'AMO',
  Obad: 'OBA',
  Jonah: 'JON',
  Mic: 'MIC',
  Nah: 'NAM',
  Hab: 'HAB',
  Zeph: 'ZEP',
  Hag: 'HAG',
  Zech: 'ZEC',
  Mal: 'MAL',
  Matt: 'MAT',
  Mark: 'MRK',
  Luke: 'LUK',
  John: 'JHN',
  Acts: 'ACT',
  Rom: 'ROM',
  '1Cor': '1CO',
  '2Cor': '2CO',
  Gal: 'GAL',
  Eph: 'EPH',
  Phil: 'PHP',
  Col: 'COL',
  '1Thess': '1TH',
  '2Thess': '2TH',
  '1Tim': '1TI',
  '2Tim': '2TI',
  Titus: 'TIT',
  Phlm: 'PHM',
  Heb: 'HEB',
  Jas: 'JAS',
  '1Pet': '1PE',
  '2Pet': '2PE',
  '1John': '1JN',
  '2John': '2JN',
  '3John': '3JN',
  Jude: 'JUD',
  Rev: 'REV',
};

interface MappingRange {
  fromChapter: number;
  fromStart: number;
  fromEnd: number;
  toChapter: number;
  toStart: number;
}

interface VerseNumber {
  chapter: number;
  verse: number;
}

const sourceMaxVerses = mapping.sourceMaxVerses as Record<string, string[]>;
const targetMaxVerses = mapping.targetMaxVerses as Record<string, string[]>;
const mappedVerses = mapping.mappedVerses as Record<string, string>;

function parseReference(
  value: string,
): {
  book: string; chapter: number; start: number; end: number 
} | undefined {
  const match = /^(.+?) (\d+):(\d+)(?:-(\d+))?$/u.exec(value.trim());
  if (!match) {
    return undefined;
  }

  const [, book, chapter, start, end] = match;
  return {
    book: book!,
    chapter: Number(chapter),
    start: Number(start),
    end: end === undefined ? Number(start) : Number(end),
  };
}

const rangesByBook = new Map<string, MappingRange[]>();

for (const [source, target] of Object.entries(mappedVerses)) {
  const from = parseReference(source);
  const to = parseReference(target);
  if (!from || !to) {
    continue;
  }

  const ranges = rangesByBook.get(from.book) ?? [];
  ranges.push({
    fromChapter: from.chapter,
    fromStart: from.start,
    fromEnd: from.end,
    toChapter: to.chapter,
    toStart: to.start,
  });
  rangesByBook.set(from.book, ranges);
}

for (const ranges of rangesByBook.values()) {
  ranges.sort((left, right) => (
    (left.fromEnd - left.fromStart) - (right.fromEnd - right.fromStart)
    || left.fromChapter - right.fromChapter
    || left.fromStart - right.fromStart
  ));
}

function chapterCounts(maxVerses: Record<string, string[]>, book: string): number[] {
  return (maxVerses[book] ?? []).map(Number);
}

function toFlatIndex(
  maxVerses: Record<string, string[]>,
  book: string,
  chapter: number,
  verse: number,
): number {
  const counts = chapterCounts(maxVerses, book);
  let index = 0;
  for (let current = 1; current < chapter; current += 1) {
    index += counts[current - 1] ?? 0;
  }
  return index + verse - 1;
}

function fromFlatIndex(
  maxVerses: Record<string, string[]>,
  book: string,
  index: number,
): VerseNumber {
  const counts = chapterCounts(maxVerses, book);
  let remaining = Math.max(0, index);

  for (let chapter = 1; chapter <= counts.length; chapter += 1) {
    const count = counts[chapter - 1] ?? 0;
    if (remaining < count) {
      return { chapter, verse: remaining + 1 };
    }
    remaining -= count;
  }

  const chapter = counts.length;
  return { chapter, verse: Math.max(1, counts[chapter - 1] ?? 1) };
}

/**
 * Map an ESV/OSIS verse to the original/Hebrew numbering used for the Catholic
 * display editions. Unknown books or unmapped verses pass through unchanged.
 */
export function mapOsisVerseToNabre(
  osisBook: string,
  chapter: number,
  verse: number,
): VerseNumber {
  const book = VERSIFICATION_BOOK_CODES[osisBook];
  if (!book) {
    return { chapter, verse };
  }

  const range = rangesByBook.get(book)?.find(
    (candidate) => candidate.fromChapter === chapter
      && verse >= candidate.fromStart
      && verse <= candidate.fromEnd,
  );

  if (!range) {
    return { chapter, verse };
  }

  const sourceStart = toFlatIndex(sourceMaxVerses, book, range.fromChapter, range.fromStart);
  const sourceCurrent = toFlatIndex(sourceMaxVerses, book, chapter, verse);
  const targetStart = toFlatIndex(targetMaxVerses, book, range.toChapter, range.toStart);

  return fromFlatIndex(targetMaxVerses, book, targetStart + (sourceCurrent - sourceStart));
}

export const VERSIFICATION_ATTRIBUTION = 'Paratext versification JSON (ubsicap/versification_json), MIT';
