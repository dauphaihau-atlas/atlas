import type { BookTestament } from '../books/books-types';
import type { PlaceCategory, PlaceConfidence } from '../places/places-types';
import {
  CATEGORY_ORDER,
  CONFIDENCE_ORDER,
  TESTAMENT_ORDER,
  type AtlasFilters,
} from './filters-types';

export const FILTER_PARAM_KEYS = ['testament', 'book', 'confidence', 'type'] as const;

function isBookTestament(value: string): value is BookTestament {
  return TESTAMENT_ORDER.some((testament) => testament === value);
}

function isPlaceConfidence(value: string): value is PlaceConfidence {
  return CONFIDENCE_ORDER.some((confidence) => confidence === value);
}

function canonicalizeCategories(values: Iterable<string>): PlaceCategory[] {
  const selected = new Set(values);

  return CATEGORY_ORDER.filter((category) => selected.has(category));
}

export function parseFilters(params: URLSearchParams): AtlasFilters {
  const filters: AtlasFilters = { categories: [] };

  const testament = params.get('testament');

  if (testament !== null && isBookTestament(testament)) {
    filters.testament = testament;
  }

  const bookId = params.get('book');

  if (bookId) {
    filters.bookId = bookId;
  }

  const confidence = params.get('confidence');

  if (confidence !== null && isPlaceConfidence(confidence)) {
    filters.confidence = confidence;
  }

  const type = params.get('type');

  if (type) {
    filters.categories = canonicalizeCategories(type.split(','));
  }

  return filters;
}

export function serializeFilters(filters: AtlasFilters): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.testament) {
    params.set('testament', filters.testament);
  }

  if (filters.bookId) {
    params.set('book', filters.bookId);
  }

  if (filters.confidence) {
    params.set('confidence', filters.confidence);
  }

  const categories = canonicalizeCategories(filters.categories);

  if (categories.length > 0) {
    params.set('type', categories.join(','));
  }

  return params;
}

export function hasActiveFilters(filters: AtlasFilters): boolean {
  return Boolean(
    filters.testament
    || filters.bookId
    || filters.confidence
    || filters.categories.length > 0,
  );
}

export function activeFilterCount(filters: AtlasFilters): number {
  let count = 0;

  if (filters.testament) {
    count += 1;
  }

  if (filters.bookId) {
    count += 1;
  }

  if (filters.confidence) {
    count += 1;
  }

  if (filters.categories.length > 0) {
    count += 1;
  }

  return count;
}
