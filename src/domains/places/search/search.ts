import type { PendingPlace } from '../pending/pending-types';
import type {
  PlaceCategory,
  PlaceFeature,
  PlaceTier,
} from '../places/places-types';

type MappedPlaceSearchResult = {
  kind: 'mapped';
  slug: string;
  name: string;
  category: PlaceCategory;
  primaryType: string;
  feature: PlaceFeature;
  matchedAlternativeName?: string;
  aliases?: string[];
};

type PendingPlaceSearchResult = {
  kind: 'pending';
  slug: string;
  name: string;
  category: PlaceCategory;
  primaryType: string;
  place: PendingPlace;
};

export type PlaceSearchResult = MappedPlaceSearchResult | PendingPlaceSearchResult;

export type PlaceSearchOptions = {
  limit?: number;
  referenceCounts?: ReadonlyMap<string, number>;
};

/**
 * Case- and diacritic-insensitive search key. Vietnamese `đ` does not decompose
 * under NFD, so map it to `d` explicitly.
 */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/gu, '')
    .replace(/đ/gu, 'd')
    .replace(/Đ/gu, 'D')
    .toLowerCase()
    .replace(/\s+/gu, ' ')
    .trim();
}

/** Separator-free key so `gieru` matches `Giê-ru-sa-lem`. */
function compactSearchText(value: string): string {
  return value.replace(/[^\p{L}\p{N}]+/gu, '');
}

/**
 * Match a normalized query against a normalized value. Returns a band offset
 * within the range 0-3, or undefined when there is no match. Separators
 * (spaces, hyphens, apostrophes) do not affect the match.
 */
function matchBandOffset(
  normalizedQuery: string,
  normalizedValue: string,
): number | undefined {
  if (!normalizedValue) {
    return undefined;
  }

  const compactQuery = compactSearchText(normalizedQuery);
  const compactValue = compactSearchText(normalizedValue);

  if (normalizedValue === normalizedQuery) {
    return 0;
  }

  if (compactQuery && compactValue === compactQuery) {
    return 0;
  }

  if (normalizedValue.startsWith(normalizedQuery)) {
    return 1;
  }

  if (compactQuery && compactValue.startsWith(compactQuery)) {
    return 1;
  }

  if (
    normalizedValue
      .split(/[^\p{L}\p{N}]+/u)
      .some((word) => word.length > 0 && word.startsWith(normalizedQuery))
  ) {
    return 2;
  }

  if (compactQuery && compactValue.includes(compactQuery)) {
    return 3;
  }

  if (normalizedValue.includes(normalizedQuery)) {
    return 3;
  }

  return undefined;
}

/** Banded text match for already-normalized queries (journey names, stops). */
export function matchSearchTextBand(
  normalizedQuery: string,
  value: string,
): number | undefined {
  return matchBandOffset(normalizedQuery, normalizeSearchText(value));
}

const PRIMARY_BAND_OFFSET = 0;
const ALIAS_BAND_OFFSET = 4;

type AliasMatch = {
  band: number;
  alternativeName: string;
};

function findAliasMatch(
  normalizedQuery: string,
  alternativeNames: readonly string[] | undefined,
): AliasMatch | undefined {
  let best: AliasMatch | undefined;

  for (const alternativeName of alternativeNames ?? []) {
    const offset = matchBandOffset(normalizedQuery, normalizeSearchText(alternativeName));

    if (offset === undefined) {
      continue;
    }

    const band = ALIAS_BAND_OFFSET + offset;

    if (!best || band < best.band) {
      best = { band, alternativeName };
    }
  }

  return best;
}

type RankedCandidate = {
  result: PlaceSearchResult;
  band: number;
  references: number;
  tier: PlaceTier;
  name: string;
  index: number;
};

type MappedCandidate = RankedCandidate & {
  result: MappedPlaceSearchResult;
  normalizedName: string;
  normalizedAlternativeNames: string[];
  siteId: string | undefined;
};

function compareCandidates(left: RankedCandidate, right: RankedCandidate): number {
  return (
    left.band - right.band
    || right.references - left.references
    || left.tier - right.tier
    || left.name.localeCompare(right.name)
    || left.index - right.index
  );
}

function findCanonical(group: MappedCandidate[]): MappedCandidate | undefined {
  const referenced = group.filter((candidate) => (
    group.some((other) => (
      other !== candidate
      && other.normalizedAlternativeNames.includes(candidate.normalizedName)
    ))
  ));

  if (referenced.length === 0) {
    return undefined;
  }

  return [...referenced].sort((left, right) => (
    right.references - left.references
    || left.tier - right.tier
    || left.name.localeCompare(right.name)
  ))[0];
}

/**
 * Collapse same-site alias records into one canonical row. Only members that
 * list the canonical row's name as an alternative are collapsed, so unrelated
 * same-site records (distinct gates, for example) stay separate.
 */
function collapseAliasCandidates(candidates: MappedCandidate[]): MappedCandidate[] {
  const groups = new Map<string, MappedCandidate[]>();

  for (const candidate of candidates) {
    const { siteId } = candidate;

    if (!siteId) {
      continue;
    }

    const group = groups.get(siteId);

    if (group) {
      group.push(candidate);
    }
    else {
      groups.set(siteId, [candidate]);
    }
  }

  const collapsed = new Set<MappedCandidate>();

  for (const group of groups.values()) {
    if (group.length < 2) {
      continue;
    }

    const canonical = findCanonical(group);

    if (!canonical) {
      continue;
    }

    const members = group.filter((candidate) => (
      candidate !== canonical
      && candidate.normalizedAlternativeNames.includes(canonical.normalizedName)
    ));

    if (members.length === 0) {
      continue;
    }

    canonical.band = Math.min(canonical.band, ...members.map((member) => member.band));
    canonical.result.matchedAlternativeName = undefined;

    const aliases: string[] = [];
    const seenNames = new Set<string>();

    for (const member of [...members].sort((left, right) => (
      right.references - left.references
      || left.name.localeCompare(right.name)
    ))) {
      if (seenNames.has(member.name)) {
        continue;
      }

      seenNames.add(member.name);
      aliases.push(member.name);
    }

    canonical.result.aliases = aliases;

    for (const member of members) {
      collapsed.add(member);
    }
  }

  return candidates.filter((candidate) => !collapsed.has(candidate));
}

function buildMappedCandidates(
  normalizedQuery: string,
  places: PlaceFeature[] | undefined,
  referenceCounts: ReadonlyMap<string, number> | undefined,
): MappedCandidate[] {
  const candidates: MappedCandidate[] = [];

  (places ?? []).forEach((feature, index) => {
    const { properties } = feature;
    const primaryOffset = matchBandOffset(
      normalizedQuery,
      normalizeSearchText(properties.name),
    );

    let band: number;
    let matchedAlternativeName: string | undefined;

    if (primaryOffset !== undefined) {
      band = PRIMARY_BAND_OFFSET + primaryOffset;
    }
    else {
      const aliasMatch = findAliasMatch(normalizedQuery, properties.alternativeNames);

      if (!aliasMatch) {
        return;
      }

      band = aliasMatch.band;
      matchedAlternativeName = aliasMatch.alternativeName;
    }

    const result: MappedPlaceSearchResult = {
      kind: 'mapped',
      slug: properties.slug,
      name: properties.name,
      category: properties.category,
      primaryType: properties.primaryType,
      feature,
      ...(matchedAlternativeName === undefined ? {} : { matchedAlternativeName }),
    };

    const normalizedAlternativeNames = (properties.alternativeNames ?? []).map(
      normalizeSearchText,
    );

    candidates.push({
      result,
      band,
      references: referenceCounts?.get(properties.slug) ?? 0,
      tier: properties.tier,
      name: properties.name,
      index,
      normalizedName: normalizeSearchText(properties.name),
      normalizedAlternativeNames,
      siteId: properties.identification.modernSiteId || undefined,
    });
  });

  return candidates;
}

function buildPendingCandidates(
  normalizedQuery: string,
  pending: PendingPlace[] | undefined,
  referenceCounts: ReadonlyMap<string, number> | undefined,
): RankedCandidate[] {
  const candidates: RankedCandidate[] = [];

  (pending ?? []).forEach((place, index) => {
    const offset = matchBandOffset(normalizedQuery, normalizeSearchText(place.name));

    if (offset === undefined) {
      return;
    }

    candidates.push({
      result: {
        kind: 'pending',
        slug: place.slug,
        name: place.name,
        category: place.category,
        primaryType: place.primaryType,
        place,
      },
      band: PRIMARY_BAND_OFFSET + offset,
      references: referenceCounts?.get(place.slug) ?? 0,
      tier: place.tier,
      name: place.name,
      index,
    });
  });

  return candidates;
}

export function searchPlaces(
  query: string,
  places: PlaceFeature[] | undefined,
  pending: PendingPlace[] | undefined,
  options?: PlaceSearchOptions,
): PlaceSearchResult[] {
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) {
    return [];
  }

  const limit = options?.limit ?? 8;
  const referenceCounts = options?.referenceCounts;

  const mapped = collapseAliasCandidates(
    buildMappedCandidates(normalizedQuery, places, referenceCounts),
  );
  const pendingCandidates = buildPendingCandidates(
    normalizedQuery,
    pending,
    referenceCounts,
  );

  mapped.sort(compareCandidates);
  pendingCandidates.sort(compareCandidates);

  return [...mapped, ...pendingCandidates]
    .slice(0, limit)
    .map((candidate) => candidate.result);
}
