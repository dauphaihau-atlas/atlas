import { describe, expect, test } from 'vitest';

import { INITIAL_VIEW } from '../map-config';
import { journeyFitPadding } from './journey';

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
