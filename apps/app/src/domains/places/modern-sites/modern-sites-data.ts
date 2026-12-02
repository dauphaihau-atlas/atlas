'use client';

import type { PlaceLocale } from '../places/places-types';
import { useLocaleDataset, type DatasetState } from '../datasets';
import { isModernSiteList, type ModernSite } from './modern-sites-types';

export function useModernSites(
  locale: PlaceLocale,
  enabled = true,
): DatasetState<ModernSite[]> {
  return useLocaleDataset('modernSites', isModernSiteList, locale, enabled);
}
