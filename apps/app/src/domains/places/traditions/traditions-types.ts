import type { PlaceConfidence } from '../places/places-types';

export type Tradition = {
  id: string;
  placeSlug: string;
  claim: string;
  siteName: string;
  confidence?: PlaceConfidence;
};

const TRADITION_CONFIDENCES: readonly PlaceConfidence[] = [
  'high',
  'medium',
  'low',
  'uncertain',
];

export function isTraditionList(value: unknown): value is Tradition[] {
  if (!Array.isArray(value)) {
    return false;
  }

  return value.every((entry) => {
    if (typeof entry !== 'object' || entry === null) {
      return false;
    }

    const {
      id, placeSlug, claim, siteName, confidence,
    } = entry as {
      id?: unknown;
      placeSlug?: unknown;
      claim?: unknown;
      siteName?: unknown;
      confidence?: unknown;
    };

    return (
      typeof id === 'string'
      && typeof placeSlug === 'string'
      && typeof claim === 'string'
      && typeof siteName === 'string'
      && (confidence === undefined
        || TRADITION_CONFIDENCES.includes(confidence as PlaceConfidence))
    );
  });
}
