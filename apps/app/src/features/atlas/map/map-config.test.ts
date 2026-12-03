import { describe, expect, test } from 'vitest';

import { INITIAL_VIEW } from './map-config';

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
