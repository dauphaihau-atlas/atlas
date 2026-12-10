import type { PlaceSource } from '../places/places-types';

export type ModernSiteCoordSource = 'manual' | 'osm' | 'wikidata' | 'dataset';

export type ModernSiteImage = {
  url: string;
  credit: string;
  creditUrl?: string;
  description?: string;
  placeholder?: string;
};

export type ModernSite = {
  id: string;
  name: string;
  precisionMeters?: number;
  coordSource?: ModernSiteCoordSource;
  source?: PlaceSource;
  image?: ModernSiteImage;
};

export function isModernSiteList(value: unknown): value is ModernSite[] {
  if (!Array.isArray(value)) {
    return false;
  }

  return value.every((entry) => {
    if (typeof entry !== 'object' || entry === null) {
      return false;
    }

    const { id, name } = entry as { id?: unknown; name?: unknown };

    return typeof id === 'string' && typeof name === 'string' && name.length > 0;
  });
}
