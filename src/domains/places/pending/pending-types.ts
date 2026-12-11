import type { PlaceCategory, PlaceTier, PlaceType } from '../places/places-types';

export type PendingPlace = {
  slug: string;
  name: string;
  category: PlaceCategory;
  types: PlaceType[];
  primaryType: PlaceType;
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
      slug, name, category, types, primaryType, tier,
    } = entry as {
      slug?: unknown;
      name?: unknown;
      category?: unknown;
      types?: unknown;
      primaryType?: unknown;
      tier?: unknown;
    };

    return (
      typeof slug === 'string'
      && typeof name === 'string'
      && PLACE_CATEGORIES.includes(category as PlaceCategory)
      && Array.isArray(types)
      && types.every((type) => typeof type === 'string')
      && typeof primaryType === 'string'
      && PLACE_TIERS.includes(tier as PlaceTier)
    );
  });
}
