import { describe, expect, test } from 'vitest';

import { samePointSlugs, type SamePointFeature } from './same-point';

function point(
  slug: unknown,
  coordinates: unknown,
  type = 'Point',
): SamePointFeature {
  return {
    geometry: { type, coordinates },
    properties: slug === undefined ? {} : { slug },
  };
}

describe('samePointSlugs', () => {
  test('returns every unique slug at the reference point', () => {
    const features = [
      point('alpha', [35.2137, 31.7683]),
      point('beta', [35.2137, 31.7683]),
      point('gamma', [35.2137, 31.7683]),
      point('alpha', [35.2137, 31.7683]),
    ];

    expect(samePointSlugs(features)).toEqual(['alpha', 'beta', 'gamma']);
    expect(samePointSlugs(features, { requireAll: true })).toEqual([
      'alpha',
      'beta',
      'gamma',
    ]);
  });

  test('requireAll rejects a mixed-coordinate group', () => {
    const features = [
      point('alpha', [35.2137, 31.7683]),
      point('beta', [35.2137, 31.7683]),
      point('gamma', [35.22, 31.77]),
    ];

    expect(samePointSlugs(features, { requireAll: true })).toEqual([]);
  });

  test('without requireAll only the reference group is returned', () => {
    const features = [
      { geometry: { type: 'LineString', coordinates: [] }, properties: { slug: 'route' } },
      point('alpha', [35.2137, 31.7683]),
      point('beta', [35.2137, 31.7683]),
      point('gamma', [35.22, 31.77]),
    ];

    expect(samePointSlugs(features)).toEqual(['alpha', 'beta']);
  });

  test('invalid or missing slugs and coordinates are handled', () => {
    const features = [
      point(undefined, [35.2137, 31.7683]),
      point('alpha', [35.2137, 31.7683]),
      point(42, [35.2137, 31.7683]),
      point('broken', [Number.NaN, 31.7683]),
      { properties: { slug: 'no-geometry' } },
      point('beta', [35.2137, 31.7683]),
    ];

    expect(samePointSlugs(features)).toEqual(['alpha', 'beta']);

    expect(
      samePointSlugs(
        [point('alpha', [35.2137, 31.7683]), point(undefined, [35.2137, 31.7683])],
        { requireAll: true },
      ),
    ).toEqual([]);
    expect(samePointSlugs([])).toEqual([]);
  });

  test('coordinates within the epsilon count as co-located', () => {
    const features = [
      point('alpha', [35.2137, 31.7683]),
      point('beta', [35.2137 + 1e-10, 31.7683 - 1e-10]),
    ];

    expect(samePointSlugs(features)).toEqual(['alpha', 'beta']);
  });
});
