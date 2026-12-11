import type {
  Identification,
  IdentificationConfidence,
  ModernSite,
  ModernSiteCoordSource,
  PlaceCategory,
  PlaceRecord,
  PlaceSource,
  PlacesSource,
  Reference,
} from '../../schema';
import { bookIdForOsis } from './books';
import { mapOsisVerseToNabre } from './versification';
import type {
  OpenBibleAncient,
  OpenBibleModern,
  OpenBibleResolution,
  OpenBibleSnapshot,
} from './schema';

const OPENBIBLE_LICENSE = 'CC-BY-4.0' as const;
const OPENBIBLE_OSM_LICENSE = 'ODbL-1.0' as const;
const OPENBIBLE_GEO = 'https://www.openbible.info/geo';
const OPENBIBLE_THUMBNAIL_BASE = 'https://a.openbible.info/geo/images/512/';
const ALTERNATIVE_NAME_LIMIT = 12;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, '-')
    .replace(/^-+|-+$/gu, '')
    || 'place';
}

function displayName(ancient: OpenBibleAncient): string {
  return ancient.friendly_id.replace(/ \d+$/u, '').trim() || ancient.friendly_id;
}

function categoryFor(types: readonly string[]): PlaceCategory {
  if (types.includes('settlement')) {
    return 'city';
  }
  if (
    types.some((type) => (
      type === 'region'
      || type === 'district in settlement'
      || type === 'people group'
      || type === 'mountain range'
    ))
  ) {
    return 'region';
  }
  if (
    types.some((type) => (
      type === 'body of water'
      || type === 'river'
      || type === 'wadi'
      || type === 'spring'
      || type === 'well'
      || type === 'pool'
      || type === 'ford'
      || type === 'canal'
    ))
  ) {
    return 'waterway';
  }
  return 'landmark';
}

const PLACE_TYPE_PRECEDENCE = [
  'settlement',
  'region',
  'district in settlement',
  'people group',
  'mountain range',
  'body of water',
  'river',
  'wadi',
  'spring',
  'well',
  'pool',
  'ford',
  'canal',
  'mountain',
  'mountain ridge',
  'mountain pass',
  'valley',
  'hill',
  'island',
  'natural area',
  'forest',
  'garden',
  'field',
  'promontory',
  'cliff',
  'rock',
  'tree',
  'gate',
  'road',
  'fortification',
  'structure',
  'hall',
  'room',
  'altar',
  'campsite',
  'mine',
  'stone heap',
  'special',
] as const;

function primaryTypeFor(types: readonly string[]): string {
  return PLACE_TYPE_PRECEDENCE.find((type) => types.includes(type)) ?? types[0]!;
}

function confidenceFor(score: number): IdentificationConfidence {
  if (score >= 500) {
    return 'high';
  }
  if (score >= 250) {
    return 'medium';
  }
  if (score > 0) {
    return 'low';
  }
  return 'uncertain';
}

function coordinateSourceFor(type: string | undefined): ModernSiteCoordSource | undefined {
  if (type === 'osm') {
    return 'osm';
  }
  if (type === 'wikidata') {
    return 'wikidata';
  }
  if (type !== undefined) {
    return 'dataset';
  }
  return undefined;
}

function parseLonLat(value: string | undefined): [number, number] | undefined {
  if (!value) {
    return undefined;
  }
  const [longitude, latitude] = value.split(',').map(Number);
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
    return undefined;
  }
  if (longitude! < -180 || longitude! > 180 || latitude! < -90 || latitude! > 90) {
    return undefined;
  }
  return [longitude!, latitude!];
}

function modernUrl(modern: OpenBibleModern | undefined, id: string): string {
  return modern ? `${OPENBIBLE_GEO}/modern/${id}/${modern.friendly_id}` : `${OPENBIBLE_GEO}/modern/${id}`;
}

/**
 * Map the OpenBible modern-site thumbnail when it has the fields we can
 * attribute; partial thumbnails are dropped rather than shown uncredited.
 */
function modernSiteImage(modern: OpenBibleModern | undefined): ModernSite['image'] {
  const thumbnail = modern?.media?.thumbnail;
  const credit = thumbnail?.credit?.trim();
  if (!thumbnail?.file || !credit) {
    return undefined;
  }
  return {
    url: `${OPENBIBLE_THUMBNAIL_BASE}${thumbnail.file}`,
    credit,
    creditUrl: thumbnail.credit_url,
    description: thumbnail.description,
    placeholder: thumbnail.placeholder,
  };
}

function ancientSource(ancient: OpenBibleAncient): PlaceSource {
  return {
    dataset: 'openbible',
    datasetRecordId: ancient.id,
    license: OPENBIBLE_LICENSE,
    url: `${OPENBIBLE_GEO}/ancient/${ancient.id}/${ancient.url_slug}`,
  };
}

function alternativeNamesFor(ancient: OpenBibleAncient, primary: string): string[] {
  const counts = ancient.translation_name_counts ?? {};
  const normalizedPrimary = primary.toLowerCase();
  return Object.entries(counts)
    .filter(([name]) => name.trim().length > 0 && name.toLowerCase() !== normalizedPrimary)
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
    .map(([name]) => name.trim())
    .filter((name, index, names) => names.indexOf(name) === index)
    .slice(0, ALTERNATIVE_NAME_LIMIT);
}

interface SourceLookup {
  wikidataSourceId?: string;
  pleiadesSourceId?: string;
}

function linkedId(value: unknown): string | undefined {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }
  const record = value as { id?: unknown; ids?: unknown };
  if (typeof record.id === 'string' && record.id.length > 0) {
    return record.id;
  }
  if (Array.isArray(record.ids)) {
    const first = record.ids.find((item): item is string => typeof item === 'string' && item.length > 0);
    return first;
  }
  return undefined;
}

interface Candidate {
  modernId: string;
  coordinates: [number, number];
  score: number;
  identification: Identification;
  site: ModernSite;
}

function candidateFromResolution(
  ancient: OpenBibleAncient,
  identification: OpenBibleAncient['identifications'][number],
  resolution: OpenBibleResolution,
  modernById: ReadonlyMap<string, OpenBibleModern>,
): Candidate | undefined {
  const modernId = resolution.modern_basis_id;
  if (!modernId) {
    return undefined;
  }

  const modern = modernById.get(modernId);
  const coordinates = parseLonLat(resolution.lonlat) ?? parseLonLat(modern?.lonlat);
  if (!coordinates) {
    return undefined;
  }

  const association = ancient.modern_associations[modernId];
  const score = association?.score ??
    identification.score?.time_total ??
    resolution.best_path_score ??
    0;
  const confidence = confidenceFor(score);

  const site: ModernSite = {
    id: modernId,
    name: { en: modern?.friendly_id ?? association?.name ?? modernId },
    coordinates,
    precisionMeters: modern?.precision?.meters ?? resolution.precision_radius_meters ?? undefined,
    coordSource: coordinateSourceFor(modern?.coordinates_source?.type),
    image: modernSiteImage(modern),
    source: {
      dataset: 'openbible',
      datasetRecordId: modernId,
      license: modern?.coordinates_source?.type === 'osm'
        ? OPENBIBLE_OSM_LICENSE
        : OPENBIBLE_LICENSE,
      url: modern?.coordinates_source?.url ?? modernUrl(modern, modernId),
    },
  };

  return {
    modernId,
    coordinates,
    score,
    site,
    identification: {
      id: `id-${ancient.id}-${modernId}`,
      modernSiteId: modernId,
      status: confidence === 'high' ? 'identified' : 'proposed',
      confidence,
      score: {
        timeTotal: identification.score?.time_total,
        voteTotal: identification.score?.vote_total,
        voteAverage: identification.score?.vote_average,
        bestPathScore: resolution.best_path_score,
      },
      source: ancientSource(ancient),
    },
  };
}

function placeFromAncient(
  ancient: OpenBibleAncient,
  modernById: ReadonlyMap<string, OpenBibleModern>,
  sourceLookup: SourceLookup,
  usedSlugs: Set<string>,
): { place: PlaceRecord; sites: ModernSite[]; slug: string } {
  const baseSlug = slugify(ancient.url_slug || ancient.friendly_id);
  let slug = baseSlug;
  if (usedSlugs.has(slug)) {
    slug = `${baseSlug}-${ancient.id}`;
  }
  usedSlugs.add(slug);

  const name = displayName(ancient);
  const candidatesById = new Map<string, Candidate>();
  for (const identification of ancient.identifications) {
    for (const resolution of identification.resolutions) {
      const candidate = candidateFromResolution(ancient, identification, resolution, modernById);
      if (!candidate) {
        continue;
      }
      const existing = candidatesById.get(candidate.modernId);
      if (!existing || candidate.score > existing.score) {
        candidatesById.set(candidate.modernId, candidate);
      }
    }
  }

  const candidates = [...candidatesById.values()].sort(
    (left, right) => right.score - left.score || left.modernId.localeCompare(right.modernId),
  );
  if (candidates.length > 0) {
    candidates[0]!.identification.primary = true;
  }

  const linkedData = ancient.linked_data ?? {};
  const externalIds = {
    openbible: ancient.id,
    wikidata: sourceLookup.wikidataSourceId
      ? linkedId(linkedData[sourceLookup.wikidataSourceId])
      : undefined,
    pleiades: sourceLookup.pleiadesSourceId
      ? linkedId(linkedData[sourceLookup.pleiadesSourceId])
      : undefined,
  };
  const hasExternalIds = Object.values(externalIds).some((value) => value !== undefined);
  const topScore = candidates[0]?.score ?? 0;
  const tier = topScore >= 900 && ancient.verses.length >= 20 ? 2 : 3;

  return {
    place: {
      slug,
      name: { en: name },
      alternativeNames: alternativeNamesFor(ancient, name),
      category: categoryFor(ancient.types),
      types: [...ancient.types],
      primaryType: primaryTypeFor(ancient.types),
      tier,
      identifications: candidates.map((candidate) => candidate.identification),
      externalIds: hasExternalIds ? externalIds : undefined,
      source: ancientSource(ancient),
    },
    sites: candidates.map((candidate) => candidate.site),
    slug,
  };
}

function sourceLookupFor(snapshot: OpenBibleSnapshot): SourceLookup {
  const lookup: SourceLookup = {};
  for (const source of snapshot.sources) {
    if (source.friendly_id === 'wikidata') {
      lookup.wikidataSourceId = source.id;
    }
    if (source.friendly_id === 'pleiades') {
      lookup.pleiadesSourceId = source.id;
    }
  }
  return lookup;
}

interface VerseGroup {
  book: string;
  bookId: string;
  chapter: number;
  placeSlugs: string[];
  verses: number[];
}

function contiguousRuns(verses: readonly number[]): Array<[number, number]> {
  const sorted = [...new Set(verses)].sort((left, right) => left - right);
  const runs: Array<[number, number]> = [];
  let start = sorted[0];
  let end = sorted[0];

  for (const verse of sorted.slice(1)) {
    if (verse === end! + 1) {
      end = verse;
    }
    else {
      runs.push([start!, end!]);
      start = verse;
      end = verse;
    }
  }
  if (start !== undefined && end !== undefined) {
    runs.push([start, end]);
  }
  return runs;
}

function referencesFromSnapshot(
  snapshot: OpenBibleSnapshot,
  slugByAncientId: ReadonlyMap<string, string>,
): Reference[] {
  const placesByOsis = new Map<string, Set<string>>();
  for (const ancient of snapshot.ancient) {
    const slug = slugByAncientId.get(ancient.id);
    if (!slug) {
      continue;
    }
    for (const verse of ancient.verses) {
      const set = placesByOsis.get(verse.osis) ?? new Set<string>();
      set.add(slug);
      placesByOsis.set(verse.osis, set);
    }
  }

  const groups = new Map<string, VerseGroup>();
  for (const [osis, placeSet] of placesByOsis) {
    const parts = osis.split('.');
    if (parts.length !== 3) {
      continue;
    }
    const [book, chapterText, verseText] = parts;
    const chapter = Number(chapterText);
    const verseNumber = Number(verseText);
    const bookId = bookIdForOsis(book!);
    if (!bookId || !Number.isInteger(chapter) || !Number.isInteger(verseNumber)) {
      continue;
    }

    const placeSlugs = [...placeSet].sort();
    const key = `${book}|${chapter}|${placeSlugs.join(',')}`;
    const group = groups.get(key) ?? {
      book: book!,
      bookId,
      chapter,
      placeSlugs,
      verses: [],
    };
    group.verses.push(verseNumber);
    groups.set(key, group);
  }

  const references: Reference[] = [];
  for (const group of groups.values()) {
    for (const [sourceStart, sourceEnd] of contiguousRuns(group.verses)) {
      const displayStart = mapOsisVerseToNabre(group.book, group.chapter, sourceStart);
      const displayEnd = mapOsisVerseToNabre(group.book, group.chapter, sourceEnd);
      const sourceRef = {
        scheme: 'osis' as const,
        book: group.book,
        chapter: group.chapter,
        verse: sourceStart,
        ...(sourceEnd !== sourceStart ? { verseEnd: sourceEnd } : {}),
      };
      const source = {
        dataset: 'openbible' as const,
        datasetRecordId: `${group.book}.${group.chapter}.${sourceStart}`,
        license: OPENBIBLE_LICENSE,
        url: `${OPENBIBLE_GEO}/ancient`,
      };

      if (displayStart.chapter !== displayEnd.chapter) {
        for (let verse = sourceStart; verse <= sourceEnd; verse += 1) {
          const display = mapOsisVerseToNabre(group.book, group.chapter, verse);
          references.push({
            id: `ref-${group.bookId}-${group.chapter}-${verse}`,
            bookId: group.bookId,
            chapter: display.chapter,
            verseStart: display.verse,
            placeSlugs: group.placeSlugs,
            sourceRef: { ...sourceRef, verse, verseEnd: undefined },
            editionRefs: {
              nabre: { bookId: group.bookId, chapter: display.chapter, verseStart: display.verse },
              kpv: { bookId: group.bookId, chapter: display.chapter, verseStart: display.verse },
            },
            source,
          });
        }
        continue;
      }

      const displayRef = {
        bookId: group.bookId,
        chapter: displayStart.chapter,
        verseStart: displayStart.verse,
        ...(displayEnd.verse !== displayStart.verse ? { verseEnd: displayEnd.verse } : {}),
      };
      references.push({
        id: sourceEnd === sourceStart
          ? `ref-${group.bookId}-${group.chapter}-${sourceStart}`
          : `ref-${group.bookId}-${group.chapter}-${sourceStart}-${sourceEnd}`,
        bookId: group.bookId,
        chapter: displayStart.chapter,
        verseStart: displayStart.verse,
        ...(displayEnd.verse !== displayStart.verse ? { verseEnd: displayEnd.verse } : {}),
        placeSlugs: group.placeSlugs,
        sourceRef,
        editionRefs: { nabre: displayRef, kpv: displayRef },
        source,
      });
    }
  }

  return references.sort((left, right) => left.id.localeCompare(right.id));
}

/**
 * Convert a pinned OpenBible snapshot into Atlas's own source model. The
 * Catholic book list and editorial journeys/eras are attached by
 * `loadPlacesSource`.
 */
export function openBibleToPlacesSource(snapshot: OpenBibleSnapshot): PlacesSource {
  const modernById = new Map(snapshot.modern.map((modern) => [modern.id, modern]));
  const sourceLookup = sourceLookupFor(snapshot);
  const usedSlugs = new Set<string>();
  const places: PlaceRecord[] = [];
  const sitesById = new Map<string, ModernSite>();
  const slugByAncientId = new Map<string, string>();
  const friendlyIdByAncientId = new Map(
    snapshot.ancient.map((ancient) => [ancient.id, ancient.friendly_id] as const),
  );

  for (const ancient of snapshot.ancient) {
    const { place, sites, slug } = placeFromAncient(
      ancient,
      modernById,
      sourceLookup,
      usedSlugs,
    );
    places.push(place);
    slugByAncientId.set(ancient.id, slug);
    for (const site of sites) {
      if (!sitesById.has(site.id)) {
        sitesById.set(site.id, site);
      }
    }
  }

  const nameCounts = new Map<string, number>();
  for (const place of places) {
    const key = place.name.en.trim().toLowerCase();
    nameCounts.set(key, (nameCounts.get(key) ?? 0) + 1);
  }
  for (const place of places) {
    const key = place.name.en.trim().toLowerCase();
    const friendlyId = place.externalIds?.openbible
      ? friendlyIdByAncientId.get(place.externalIds.openbible)
      : undefined;
    if ((nameCounts.get(key) ?? 0) > 1 && friendlyId) {
      place.name = { ...place.name, en: friendlyId.replace(/ 1$/u, '') };
    }
  }

  return {
    modernSites: [...sitesById.values()],
    places,
    books: [],
    references: referencesFromSnapshot(snapshot, slugByAncientId),
    journeyEras: [],
    journeys: [],
  };
}
