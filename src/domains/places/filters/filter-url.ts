import type { BookTestament } from '../books/books-types';
import type { PlaceConfidence } from '../places/places-types';
import {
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

function canonicalizeTypes(values: Iterable<string>): string[] {
  const selected = new Set<string>();

  for (const value of values) {
    const token = value.trim();

    if (token) {
      selected.add(token);
    }
  }

  return [...selected].sort();
}

export function parseFilters(params: URLSearchParams): AtlasFilters {
  const filters: AtlasFilters = { types: [] };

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
    filters.types = canonicalizeTypes(type.split(','));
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

  const types = canonicalizeTypes(filters.types);

  if (types.length > 0) {
    params.set('type', types.join(','));
  }

  return params;
}

export function hasActiveFilters(filters: AtlasFilters): boolean {
  return Boolean(
    filters.testament
    || filters.bookId
    || filters.confidence
    || filters.types.length > 0,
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

  if (filters.types.length > 0) {
    count += 1;
  }

  return count;
}
