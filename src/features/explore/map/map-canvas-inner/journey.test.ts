import { describe, expect, test } from 'vitest';

import type {
  JourneyFeature,
  PlaceConfidence,
  PlaceFeature,
  PlaceFeatureCollection,
} from '@/domains/places';

import { INITIAL_VIEW } from '../map-config';
import { buildStops, journeyFitPadding } from './journey';

const [[minLng, minLat], [maxLng, maxLat]] = INITIAL_VIEW.maxBounds;

function expectInsideBounds([lng, lat]: [number, number]) {
  expect(lng).toBeGreaterThanOrEqual(minLng);
  expect(lng).toBeLessThanOrEqual(maxLng);
  expect(lat).toBeGreaterThanOrEqual(minLat);
  expect(lat).toBeLessThanOrEqual(maxLat);
}

describe('journey map framing', () => {
  test('bounds include the Pauline route endpoints and Rome with margin', () => {
    const antioch: [number, number] = [36.1606, 36.2022];
    const rome: [number, number] = [12.4964, 41.9028];

    expectInsideBounds(antioch);
    expectInsideBounds(rome);
    expect(rome[0] - minLng).toBeGreaterThan(5);
    expect(maxLat - rome[1]).toBeGreaterThan(5);
  });

  test('compact viewports reserve the bottom sheet when fitting a journey', () => {
    const mobile = journeyFitPadding({ height: 780, viewportHeight: 844 }, true);

    expect(mobile.bottom).toBeGreaterThan(500);
    expect(mobile.top + mobile.bottom).toBeLessThan(780);

    const desktop = journeyFitPadding({ height: 900, viewportHeight: 900 }, false);

    expect(desktop).toEqual({
      top: 48, right: 48, bottom: 48, left: 48, 
    });
  });
});

function place(slug: string, confidence: PlaceConfidence): PlaceFeature {
  return {
    type: 'Feature',
    id: `place-${slug}`,
    geometry: { type: 'Point', coordinates: [35.2137, 31.7683] },
    properties: {
      slug,
      name: slug,
      category: 'city',
      types: ['settlement'],
      primaryType: 'settlement',
      tier: 1,
      identification: {
        id: `identification-${slug}`,
        modernSiteId: `site-${slug}`,
        status: 'identified',
        confidence,
      },
    },
  };
}

const journey: JourneyFeature = {
  type: 'Feature',
  id: 'exodus',
  geometry: {
    type: 'LineString',
    coordinates: [[31.2, 30.0], [35.2, 31.8]],
  },
  properties: {
    id: 'exodus',
    name: 'Exodus',
    eraId: 'genesis-exodus',
    eraName: 'Genesis & Exodus',
    eraOrder: 1,
    order: 3,
    referenceIds: [],
    stops: [
      {
        slug: 'memphis', name: 'Memphis', order: 0, coordinates: [31.2, 30.0],
      },
      {
        slug: 'jerusalem', name: 'Jerusalem', order: 1, coordinates: [35.2, 31.8],
      },
      {
        slug: 'unknown-site', name: 'Unknown Site', order: 2, coordinates: [34.0, 31.0],
      },
    ],
  },
};

function places(...features: PlaceFeature[]): PlaceFeatureCollection {
  return { type: 'FeatureCollection', features };
}

describe('journey stop metadata', () => {
  test('matches stop confidence to places and falls back to uncertain', () => {
    const collection = places(place('memphis', 'high'), place('jerusalem', 'low'));

    const stops = buildStops(journey, collection).features;

    expect(stops.map((stop) => stop.properties.confidence)).toEqual([
      'high', 'low', 'uncertain',
    ]);
  });

  test('marks only the selected stop active', () => {
    const collection = places(place('memphis', 'high'), place('jerusalem', 'low'));

    const stops = buildStops(journey, collection, 'jerusalem').features;

    expect(stops.map((stop) => stop.properties.selected)).toEqual([0, 1, 0]);
    expect(stops.map((stop) => stop.properties.label)).toEqual(['1', '2', '3']);
  });

  test('returns no stops without a journey', () => {
    expect(buildStops(undefined, places(place('memphis', 'high'))).features).toEqual([]);
  });
});
