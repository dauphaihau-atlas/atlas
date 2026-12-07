import type {
  ExpressionSpecification,
  Map as MapLibreMap,
} from 'maplibre-gl';

export const BASE_COUNTRY_LABEL_LAYER_ID = 'label_country';

/**
 * Vietnamese Catholic (Kinh Thánh) names for basemap country labels.
 *
 * These follow the same transliteration convention as the ancient-place overlay
 * in `packages/data/src/sources/place-names.vi.ts` (`lebanon: 'Li-băng'`,
 * `syria-1: 'Xy-ri'`), so the basemap agrees with the app's own place labels.
 * Egypt is the exception: it uses the spaced `Ai Cập` requested for the basemap,
 * while the place data keeps `Ai-cập`. Jordan uses the biblical land name
 * `Gio-đan`, not the modern state name.
 *
 * Aside from the Egypt display exception, the table is intentionally Bible-only.
 * Modern Vietnamese exonyms for other countries come from the tile's `name:vi`
 * (France → Pháp, Italy → Ý); countries without a Bible-edition name (e.g. Iraq)
 * fall back to the tile name. Only the `label_country` layer is changed, and
 * only when the locale is `vi`.
 */
export const BASE_COUNTRY_NAMES_VI: Readonly<Record<string, string>> = {
  Israel: 'Ít-ra-en',
  Cyprus: 'Sýp',
  Egypt: 'Ai Cập',
  Lebanon: 'Li-băng',
  Syria: 'Xy-ri',
  Jordan: 'Gio-đan',
};

const VI_COUNTRY_NAME_FALLBACK: ExpressionSpecification = [
  'coalesce',
  ['get', 'name:vi'],
  ['get', 'name:en'],
  ['get', 'name_en'],
  ['get', 'name:latin'],
  ['get', 'name'],
];

export function countryLabelTextField(locale: string): ExpressionSpecification | null {
  if (locale !== 'vi') {
    return null;
  }

  const overrides = Object.entries(BASE_COUNTRY_NAMES_VI).flatMap(
    ([name, localized]) => [name, localized],
  );

  // The spread of override pairs widens the tuple, so assert the assembled expression.
  return [
    'match',
    ['get', 'name:en'],
    ...overrides,
    VI_COUNTRY_NAME_FALLBACK,
  ] as unknown as ExpressionSpecification;
}

export function applyCountryLabelLocale(map: MapLibreMap, locale: string): void {
  const textField = countryLabelTextField(locale);

  if (!textField || !map.getLayer(BASE_COUNTRY_LABEL_LAYER_ID)) {
    return;
  }

  map.setLayoutProperty(BASE_COUNTRY_LABEL_LAYER_ID, 'text-field', textField);
}
