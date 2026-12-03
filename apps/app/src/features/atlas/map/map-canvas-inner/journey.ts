import type {
  JourneyFeature,
  JourneyFeatureCollection,
  PlaceFeatureCollection,
} from '@/domains/places';

import { JOURNEY_FIT_PADDING } from '../map-config';
import { EMPTY_STOPS } from './constants';
import type { JourneyStopCollection } from './types';

export type JourneyFitPadding = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

type MapContainerMetrics = {
  height: number;
  viewportHeight: number;
};

/**
 * Keep every journey stop inside the visible map. Compact viewports overlay a
 * bottom sheet covering up to 65svh, while the desktop place panel sits beside
 * the map instead of over it, so only the compact case reserves the bottom.
 */
export function journeyFitPadding(
  { height, viewportHeight }: MapContainerMetrics,
  compact: boolean,
): JourneyFitPadding {
  const edge = JOURNEY_FIT_PADDING;

  if (!compact) {
    return {
      top: edge, right: edge, bottom: edge, left: edge, 
    };
  }

  const sheet = Math.round(viewportHeight * 0.65) + (edge / 2);
  const bottom = Math.min(sheet, Math.max(edge, height - edge - 64));

  return {
    top: edge, right: edge, bottom, left: edge, 
  };
}

export function selectJourney(
  journeys: JourneyFeatureCollection | undefined,
  journeyId: string | null,
) {
  return journeyId
    ? journeys?.features.find((feature) => feature.properties.id === journeyId)
    : undefined;
}

export function buildStops(
  feature: JourneyFeature | undefined,
  places?: PlaceFeatureCollection,
  selectedSlug?: string | null,
): JourneyStopCollection {
  if (!feature) {
    return EMPTY_STOPS;
  }

  const confidenceBySlug = new Map(
    places?.features.map((place) => [
      place.properties.slug,
      place.properties.identification.confidence,
    ]),
  );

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
        confidence: confidenceBySlug.get(stop.slug) ?? 'uncertain',
        selected: stop.slug === selectedSlug ? 1 : 0,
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
