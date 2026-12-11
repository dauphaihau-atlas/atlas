import type { BookTestament } from '../books/books-types';
import type { PlaceConfidence, PlaceType } from '../places/places-types';

export type AtlasFilters = {
  testament?: BookTestament;
  bookId?: string;
  confidence?: PlaceConfidence;
  types: PlaceType[];
};

export const EMPTY_FILTERS: AtlasFilters = { types: [] };

export const CONFIDENCE_ORDER: readonly PlaceConfidence[] = [
  'high',
  'medium',
  'low',
  'uncertain',
];

export const TESTAMENT_ORDER: readonly BookTestament[] = ['old', 'new'];
