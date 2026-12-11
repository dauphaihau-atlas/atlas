import type { PlaceType } from './places-types';

type PlaceTypeTranslator = ((key: string) => string) & {
  has: (key: string) => boolean;
};

export function placeTypeLabel(
  translate: PlaceTypeTranslator,
  type: PlaceType,
): string {
  return translate.has(type) ? translate(type) : translate('unknown');
}
