import type { PlaceCategory, PlaceTier } from '../places/places-types';

export type PendingPlace = {
  slug: string;
  name: string;
  category: PlaceCategory;
  tier: PlaceTier;
};

const PLACE_CATEGORIES: readonly PlaceCategory[] = ['city', 'region', 'landmark', 'waterway'];

const PLACE_TIERS: readonly PlaceTier[] = [1, 2, 3];

export function isPendingPlaceList(value: unknown): value is PendingPlace[] {
  if (!Array.isArray(value)) {
    return false;
  }

  return value.every((entry) => {
    if (typeof entry !== 'object' || entry === null) {
      return false;
    }

    const {
      slug, name, category, tier,
    } = entry as {
      slug?: unknown;
      name?: unknown;
      category?: unknown;
      tier?: unknown;
    };

    return (
      typeof slug === 'string'
      && typeof name === 'string'
      && PLACE_CATEGORIES.includes(category as PlaceCategory)
      && PLACE_TIERS.includes(tier as PlaceTier)
    );
  });
}
