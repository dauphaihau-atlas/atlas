const EPSILON = 1e-9;

export type SamePointFeature = {
  geometry?: {
    type?: string;
    coordinates?: unknown;
  } | null;
  properties?: Record<string, unknown> | null;
};

export type SamePointOptions = {
  requireAll?: boolean;
};

function pointCoordinates(feature: SamePointFeature): [number, number] | null {
  const geometry = feature.geometry;

  if (!geometry || geometry.type !== 'Point' || !Array.isArray(geometry.coordinates)) {
    return null;
  }

  const [lng, lat] = geometry.coordinates;

  if (
    typeof lng !== 'number'
    || typeof lat !== 'number'
    || !Number.isFinite(lng)
    || !Number.isFinite(lat)
  ) {
    return null;
  }

  return [lng, lat];
}

/**
 * Collects the unique place slugs that share the reference point.
 *
 * The reference is the first feature with a finite `[lng, lat]` Point
 * coordinate. Without `requireAll`, only co-located features contribute
 * slugs; with it, every feature must be a valid, co-located, slugged Point
 * or the result is empty (used to decide whether a cluster lies entirely on
 * one map point).
 */
export function samePointSlugs(
  features: readonly SamePointFeature[],
  options: SamePointOptions = {},
): string[] {
  const requireAll = options.requireAll ?? false;
  let reference: [number, number] | null = null;

  for (const feature of features) {
    const coordinates = pointCoordinates(feature);

    if (coordinates) {
      reference = coordinates;
      break;
    }
  }

  if (!reference) {
    return [];
  }

  const slugs: string[] = [];
  const seen = new Set<string>();

  for (const feature of features) {
    const coordinates = pointCoordinates(feature);
    const rawSlug = feature.properties?.['slug'];
    const slug = typeof rawSlug === 'string' ? rawSlug : null;
    const coLocated = Boolean(
      coordinates
      && Math.abs(reference[0] - coordinates[0]) <= EPSILON
      && Math.abs(reference[1] - coordinates[1]) <= EPSILON,
    );

    if (requireAll) {
      if (!coLocated || !slug) {
        return [];
      }
    }
    else if (!coLocated || !slug) {
      continue;
    }

    if (!seen.has(slug)) {
      seen.add(slug);
      slugs.push(slug);
    }
  }

  return slugs;
}
