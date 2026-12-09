'use client';

import { useMemo } from 'react';

import { useSharedDataset, type DatasetState } from '../datasets';
import {
  isPlaceFacetsRecord,
  toPlaceFacets,
  type PlaceFacets,
} from './facets';

export function useFacets(): DatasetState<PlaceFacets> {
  const state = useSharedDataset('facets', isPlaceFacetsRecord);
  const data = useMemo(() => toPlaceFacets(state.data), [state.data]);

  return {
    data,
    isLoading: state.isLoading,
    isError: state.isError,
  };
}
