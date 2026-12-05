'use client';

import type { PlaceLocale } from '../places/places-types';
import { useLocaleDataset, type DatasetState } from '../datasets';
import { isBookList, type Book } from './books-types';

export function useBooks(
  locale: PlaceLocale,
  enabled = true,
): DatasetState<Book[]> {
  return useLocaleDataset('books', isBookList, locale, enabled);
}
