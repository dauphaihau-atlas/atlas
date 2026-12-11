import type {
  Book,
  Journey,
  JourneyEra,
  ModernSite,
  PlaceRecord,
  PlacesSource,
  Reference,
} from '../schema';

/** Small self-contained source used by the generate and validate tests. */
export const FIXTURE_MODERN_SITES: ModernSite[] = [
  {
    id: 'site-alpha',
    name: { vi: 'Nơi An-pha', en: 'Alpha Site' },
    coordinates: [35.2, 31.7],
    precisionMeters: 100,
    coordSource: 'manual',
    image: {
      url: 'https://a.openbible.info/geo/images/512/example-site.jpg',
      credit: 'Photo Author',
      creditUrl: 'https://commons.wikimedia.org/wiki/File:Example.jpg',
      description: 'Example site <modern id="m-alpha">Alpha</modern> today.',
      placeholder: '#c7d8e1,#767d7f,#5e4933',
    },
    source: {
      dataset: 'openbible',
      datasetRecordId: 'm-alpha',
      license: 'CC-BY-4.0',
      url: 'https://www.openbible.info/geo/modern/m-alpha',
    },
  },
  {
    id: 'site-beta',
    name: { en: 'Beta Site' },
    coordinates: [35.5, 33],
  },
];

export const FIXTURE_PLACES: PlaceRecord[] = [
  {
    slug: 'alpha',
    name: { vi: 'An-pha', en: 'Alpha' },
    alternativeNames: ['Alpha alias', 'An-pha cổ'],
    biblicalContext: {
      vi: 'Bối cảnh Kinh Thánh của An-pha.',
      en: 'Biblical context for Alpha.',
    },
    keyReferenceIds: ['ref-alpha'],
    category: 'city',
    types: ['settlement'],
    primaryType: 'settlement',
    tier: 1,
    identifications: [
      {
        id: 'identification-alpha',
        modernSiteId: 'site-alpha',
        status: 'identified',
        confidence: 'high',
        primary: true,
        score: {
          timeTotal: 703,
          voteTotal: 846,
          voteAverage: 24,
          bestPathScore: 673,
        },
      },
    ],
    externalIds: { openbible: 'a-alpha', wikidata: 'Q1' },
    source: { dataset: 'openbible', datasetRecordId: 'a-alpha', license: 'CC-BY-4.0' },
  },
  {
    slug: 'beta',
    name: { en: 'Beta' },
    category: 'region',
    types: ['region'],
    primaryType: 'region',
    tier: 2,
    identifications: [
      {
        id: 'identification-beta-primary',
        modernSiteId: 'site-beta',
        status: 'identified',
        confidence: 'medium',
        primary: true,
      },
      {
        id: 'identification-beta-candidate',
        modernSiteId: 'site-alpha',
        status: 'proposed',
        confidence: 'low',
        primary: false,
      },
    ],
  },
  {
    slug: 'gamma',
    name: { vi: 'Ga-ma', en: 'Gamma' },
    category: 'landmark',
    types: ['cliff'],
    primaryType: 'cliff',
    tier: 3,
    identifications: [],
  },
  {
    slug: 'river',
    name: { vi: 'Sông', en: 'River' },
    category: 'waterway',
    types: ['river'],
    primaryType: 'river',
    tier: 2,
    geometry: { type: 'LineString', coordinates: [[35.4, 31], [35.5, 32]] },
    identifications: [],
  },
];

export const FIXTURE_BOOKS: Book[] = [
  {
    id: 'genesis',
    name: { vi: 'Sáng Thế', en: 'Genesis' },
    abbreviation: { vi: 'St', en: 'Gn' },
    order: 1,
    testament: 'old',
    deuterocanonical: false,
  },
  {
    id: 'exodus',
    name: { vi: 'Xuất Hành', en: 'Exodus' },
    abbreviation: { vi: 'Xh', en: 'Ex' },
    order: 2,
    testament: 'old',
    deuterocanonical: false,
  },
  {
    id: 'tobit',
    name: { vi: 'Tô-bi-a', en: 'Tobit' },
    abbreviation: { vi: 'Tb', en: 'Tb' },
    order: 3,
    testament: 'old',
    deuterocanonical: true,
  },
  {
    id: 'matthew',
    name: { vi: 'Mát-thêu', en: 'Matthew' },
    abbreviation: { vi: 'Mt', en: 'Mt' },
    order: 4,
    testament: 'new',
    deuterocanonical: false,
  },
];

export const FIXTURE_REFERENCES: Reference[] = [
  {
    id: 'ref-alpha',
    bookId: 'genesis',
    chapter: 1,
    verseStart: 1,
    verseEnd: 3,
    placeSlugs: ['alpha'],
    journeyIds: ['journey-alpha'],
    sourceRef: {
      scheme: 'osis', book: 'Gen', chapter: 1, verse: 1, verseEnd: 3,
    },
    source: { dataset: 'openbible', datasetRecordId: 'a-alpha', license: 'CC-BY-4.0' },
  },
  {
    id: 'ref-beta',
    bookId: 'exodus',
    chapter: 3,
    verseStart: 2,
    placeSlugs: ['beta'],
  },
];

export const FIXTURE_ERAS: JourneyEra[] = [
  {
    id: 'era-alpha',
    name: { vi: 'Thời kỳ An-pha', en: 'Alpha Era' },
    order: 1,
  },
];

export const FIXTURE_JOURNEYS: Journey[] = [
  {
    id: 'journey-alpha',
    name: { vi: 'Hành trình An-pha', en: 'Alpha Journey' },
    eraId: 'era-alpha',
    order: 1,
    stopSlugs: ['alpha', 'beta'],
    referenceIds: ['ref-alpha'],
  },
  {
    id: 'journey-beta',
    name: { vi: 'Hành trình Bê-ta', en: 'Beta Journey' },
    eraId: 'era-alpha',
    order: 2,
    stopSlugs: ['beta', 'alpha'],
    referenceIds: [],
  },
];

/** The complete fixture source; tests may spread it to isolate one change. */
export const FIXTURE_SOURCE: PlacesSource = {
  modernSites: FIXTURE_MODERN_SITES,
  places: FIXTURE_PLACES,
  books: FIXTURE_BOOKS,
  references: FIXTURE_REFERENCES,
  journeyEras: FIXTURE_ERAS,
  journeys: FIXTURE_JOURNEYS,
};
