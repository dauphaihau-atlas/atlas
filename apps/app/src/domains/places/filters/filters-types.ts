import type { BookTestament } from '../books/books-types';
import type { PlaceCategory, PlaceConfidence } from '../places/places-types';

export type AtlasFilters = {
  testament?: BookTestament;
  bookId?: string;
  confidence?: PlaceConfidence;
  categories: PlaceCategory[];
};

export const EMPTY_FILTERS: AtlasFilters = { categories: [] };

export const CATEGORY_ORDER: readonly PlaceCategory[] = ['city', 'region', 'landmark', 'waterway'];

export const CONFIDENCE_ORDER: readonly PlaceConfidence[] = [
  'high',
  'medium',
  'low',
  'uncertain',
];

export const TESTAMENT_ORDER: readonly BookTestament[] = ['old', 'new'];
