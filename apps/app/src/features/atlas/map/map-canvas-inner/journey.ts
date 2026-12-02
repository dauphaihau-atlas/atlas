import type { JourneyFeature, JourneyFeatureCollection } from '@/domains/places';

import { EMPTY_STOPS } from './constants';
import type { JourneyStopCollection } from './types';

export function selectJourney(
  journeys: JourneyFeatureCollection | undefined,
  journeyId: string | null,
) {
  return journeyId
    ? journeys?.features.find((feature) => feature.properties.id === journeyId)
    : undefined;
}

export function buildStops(feature: JourneyFeature | undefined): JourneyStopCollection {
  if (!feature) {
    return EMPTY_STOPS;
  }

  return {
    type: 'FeatureCollection',
    features: feature.properties.stops.map((stop, index) => ({
      type: 'Feature',
      id: stop.slug,
      geometry: { type: 'Point', coordinates: stop.coordinates },
      properties: {
        slug: stop.slug,
        name: stop.name,
        order: stop.order,
        label: String(index + 1),
      },
    })),
  };
}

export function routeBounds(feature: JourneyFeature | undefined) {
  if (!feature || feature.geometry.coordinates.length === 0) {
    return undefined;
  }

  const [firstLng, firstLat] = feature.geometry.coordinates[0]!;
  let minLng = firstLng;
  let minLat = firstLat;
  let maxLng = firstLng;
  let maxLat = firstLat;

  for (const [lng, lat] of feature.geometry.coordinates) {
    minLng = Math.min(minLng, lng);
    minLat = Math.min(minLat, lat);
    maxLng = Math.max(maxLng, lng);
    maxLat = Math.max(maxLat, lat);
  }

  return [[minLng, minLat], [maxLng, maxLat]] as [[number, number], [number, number]];
}

export function journeyStopSlugs(feature: JourneyFeature | undefined): string[] {
  return feature?.properties.stops.map((stop) => stop.slug) ?? [];
}
