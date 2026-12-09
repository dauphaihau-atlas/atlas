import { describe, expect, test } from 'bun:test';

import { applyNameOverlay } from './index';

interface NamedPlace {
  slug: string;
  name: { en: string; vi?: string };
}

function records(): NamedPlace[] {
  return [
    { slug: 'alpha', name: { en: 'Alpha' } },
    { slug: 'beta', name: { en: 'Beta', vi: 'Bê-ta' } },
  ];
}

describe('applyNameOverlay', () => {
  test('adds Vietnamese names and keeps the English name', () => {
    const [alpha, beta] = applyNameOverlay(
      records(),
      { alpha: 'An-pha' },
      (record) => record.slug,
      'place',
    );

    expect(alpha!.name).toEqual({ en: 'Alpha', vi: 'An-pha' });
    expect(beta!.name).toEqual({ en: 'Beta', vi: 'Bê-ta' });
  });

  test('leaves records without an entry untouched', () => {
    const [, beta] = applyNameOverlay(
      records(),
      { alpha: 'An-pha' },
      (record) => record.slug,
      'place',
    );

    expect(beta).toEqual(records()[1]);
  });

  test('fails when the overlay references an unknown id', () => {
    expect(() => applyNameOverlay(
      records(),
      { gamma: 'Ga-ma' },
      (record) => record.slug,
      'place',
    )).toThrow('place name overlay references unknown ids: gamma');
  });
});
