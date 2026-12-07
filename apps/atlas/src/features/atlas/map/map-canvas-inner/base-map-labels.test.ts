import type { Map as MapLibreMap } from 'maplibre-gl';
import {
  describe, expect, test, vi, type Mock,
} from 'vitest';

import {
  BASE_COUNTRY_LABEL_LAYER_ID,
  applyCountryLabelLocale,
  countryLabelTextField,
} from './base-map-labels';

describe('countryLabelTextField', () => {
  test('returns null for English', () => {
    expect(countryLabelTextField('en')).toBeNull();
  });

  test('returns null for an unknown locale', () => {
    expect(countryLabelTextField('fr')).toBeNull();
  });

  test('matches Vietnamese country overrides with a name:vi fallback chain', () => {
    expect(countryLabelTextField('vi')).toEqual([
      'match',
      ['get', 'name:en'],
      'Israel', 'Ít-ra-en',
      'Cyprus', 'Sýp',
      'Egypt', 'Ai Cập',
      'Lebanon', 'Li-băng',
      'Syria', 'Xy-ri',
      'Jordan', 'Gio-đan',
      [
        'coalesce',
        ['get', 'name:vi'],
        ['get', 'name:en'],
        ['get', 'name_en'],
        ['get', 'name:latin'],
        ['get', 'name'],
      ],
    ]);
  });
});

type MapStub = {
  getLayer: Mock<(id: string) => Record<string, unknown> | undefined>;
  setLayoutProperty: Mock;
};

function createMapStub(layer: Record<string, unknown> | undefined): MapStub {
  return {
    getLayer: vi.fn(() => layer),
    setLayoutProperty: vi.fn(),
  };
}

function applyTo(stub: MapStub, locale: string): void {
  applyCountryLabelLocale(stub as unknown as MapLibreMap, locale);
}

describe('applyCountryLabelLocale', () => {
  test('sets the text-field on the country label layer for Vietnamese', () => {
    const stub = createMapStub({ id: BASE_COUNTRY_LABEL_LAYER_ID });

    applyTo(stub, 'vi');

    expect(stub.setLayoutProperty).toHaveBeenCalledTimes(1);
    expect(stub.setLayoutProperty).toHaveBeenCalledWith(
      BASE_COUNTRY_LABEL_LAYER_ID,
      'text-field',
      countryLabelTextField('vi'),
    );
  });

  test('makes no call for English', () => {
    const stub = createMapStub({ id: BASE_COUNTRY_LABEL_LAYER_ID });

    applyTo(stub, 'en');

    expect(stub.setLayoutProperty).not.toHaveBeenCalled();
  });

  test('makes no call when the country label layer is absent', () => {
    const stub = createMapStub(undefined);

    applyTo(stub, 'vi');

    expect(stub.setLayoutProperty).not.toHaveBeenCalled();
  });
});
