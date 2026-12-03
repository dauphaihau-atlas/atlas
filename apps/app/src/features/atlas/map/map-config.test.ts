import { describe, expect, test } from 'vitest';

import {
  INITIAL_VIEW,
  MAP_COLORS,
  PLACES_CLUSTER_MAX_ZOOM,
  PLACES_CLUSTER_RADIUS,
  PLACE_CONFIDENCE_COLOR_EXPRESSION,
} from './map-config';

const [[minLng, minLat], [maxLng, maxLat]] = INITIAL_VIEW.maxBounds;

function expectInsideBounds([lng, lat]: [number, number]) {
  expect(lng).toBeGreaterThanOrEqual(minLng);
  expect(lng).toBeLessThanOrEqual(maxLng);
  expect(lat).toBeGreaterThanOrEqual(minLat);
  expect(lat).toBeLessThanOrEqual(maxLat);
}

describe('atlas world view', () => {
  test('bounds reach London, West Africa, and Central/South Asia', () => {
    const anchors: [number, number][] = [
      [-0.1276, 51.5072], // London
      [-10.8, 6.3], // Monrovia, Liberia
      [-3.0, 16.8], // Timbuktu, Mali
      [51.389, 35.689], // Tehran, Iran
      [73.0479, 33.6844], // Islamabad, Pakistan
      [71.43, 51.13], // Astana, Kazakhstan
    ];

    for (const anchor of anchors) {
      expectInsideBounds(anchor);
    }
  });

  test('bounds still contain the Levant and the Pauline route to Rome', () => {
    expectInsideBounds(INITIAL_VIEW.center);
    expectInsideBounds([12.4964, 41.9028]); // Rome
    expectInsideBounds([36.1606, 36.2022]); // Antioch
  });

  test('minZoom blocks an empty world and stays below the initial zoom', () => {
    expect(INITIAL_VIEW.minZoom).toBeGreaterThanOrEqual(1);
    expect(INITIAL_VIEW.minZoom).toBeLessThanOrEqual(3);
    expect(INITIAL_VIEW.minZoom).toBeLessThan(INITIAL_VIEW.zoom);
    expect(INITIAL_VIEW.maxZoom).toBeGreaterThan(INITIAL_VIEW.zoom);
  });
});

describe('atlas place clusters', () => {
  test('groups dissolve before the street-level zoom', () => {
    expect(PLACES_CLUSTER_RADIUS).toBeGreaterThanOrEqual(40);
    expect(PLACES_CLUSTER_RADIUS).toBeLessThanOrEqual(56);
    expect(PLACES_CLUSTER_MAX_ZOOM).toBe(7);
  });

  test('confidence expression colors each level and falls back to uncertain', () => {
    const expression = PLACE_CONFIDENCE_COLOR_EXPRESSION as unknown[];
    const fallback = expression[expression.length - 1] as string;
    const colors = new Map<string, string>();

    for (let index = 2; index < expression.length - 1; index += 2) {
      colors.set(expression[index] as string, expression[index + 1] as string);
    }

    expect(colors.get('high')).toBe(MAP_COLORS.confidenceHigh);
    expect(colors.get('medium')).toBe(MAP_COLORS.confidenceMedium);
    expect(colors.get('low')).toBe(MAP_COLORS.confidenceLow);
    expect(fallback).toBe(MAP_COLORS.confidenceUncertain);
    expect(colors.get('unclassified') ?? fallback).toBe(MAP_COLORS.confidenceUncertain);
  });
});
