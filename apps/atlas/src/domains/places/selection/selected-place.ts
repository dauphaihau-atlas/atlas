import type { PendingPlace } from '../pending/pending-types';
import type { PlaceFeature, PlaceFeatureCollection } from '../places/places-types';

export type SelectedPlace =
  | { kind: 'mapped'; feature: PlaceFeature }
  | { kind: 'pending'; place: PendingPlace };

export function findSelectedPlace(
  slug: string | null,
  places: PlaceFeatureCollection | undefined,
  pending: PendingPlace[] | undefined,
): SelectedPlace | undefined {
  if (!slug) {
    return undefined;
  }

  const feature = places?.features.find(
    (candidate) => candidate.properties.slug === slug,
  );

  if (feature) {
    return { kind: 'mapped', feature };
  }

  const place = pending?.find((candidate) => candidate.slug === slug);

  return place ? { kind: 'pending', place } : undefined;
}
