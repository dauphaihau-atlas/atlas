'use client';

import { useSharedDataset, type DatasetState } from '../datasets';
import { isReferenceList, type Reference } from './references-types';

export function useReferences(enabled = true): DatasetState<Reference[]> {
  return useSharedDataset('references', isReferenceList, enabled);
}
