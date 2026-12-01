'use client';

import { useEffect, useState } from 'react';

import {
  isPlaceFeatureCollection,
  type PlaceFeatureCollection,
  type PlaceLocale,
} from './places-types';

const MANIFEST_PATH = '/data/manifest.json';

type DataManifest = {
  schemaVersion: number;
  version: string;
  defaultLocale?: string;
  datasets?: {
    places?: {
      locales?: Partial<Record<PlaceLocale, string>>;
    };
  };
};

export type PlacesState = {
  data: PlaceFeatureCollection | undefined;
  isLoading: boolean;
  isError: boolean;
};

type PlacesSnapshot = PlacesState & { locale: PlaceLocale };

// Immutable once loaded, so the same collection can be shared by every consumer.
const placesCache = new Map<PlaceLocale, PlaceFeatureCollection>();

function isDataManifest(value: unknown): value is DataManifest {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const manifest = value as Partial<DataManifest>;

  return (
    typeof manifest.schemaVersion === 'number'
    && typeof manifest.version === 'string'
    && typeof manifest.datasets === 'object'
    && manifest.datasets !== null
  );
}

function readPlacesPath(manifest: DataManifest, locale: PlaceLocale) {
  const path = manifest.datasets?.places?.locales?.[locale];

  return typeof path === 'string' && path.length > 0 ? path : undefined;
}

async function loadPlaces(locale: PlaceLocale, signal: AbortSignal) {
  const cached = placesCache.get(locale);

  if (cached) {
    return cached;
  }

  const manifestResponse = await fetch(MANIFEST_PATH, {
    cache: 'no-cache',
    signal,
  });

  if (!manifestResponse.ok) {
    throw new Error(`Failed to load the data manifest (${manifestResponse.status}).`);
  }

  const manifest: unknown = await manifestResponse.json();

  if (!isDataManifest(manifest)) {
    throw new Error('The data manifest has an unexpected shape.');
  }

  const path = readPlacesPath(manifest, locale);

  if (!path) {
    throw new Error(`The data manifest has no places dataset for "${locale}".`);
  }

  const separator = path.includes('?') ? '&' : '?';
  const placesResponse = await fetch(
    `${path}${separator}v=${encodeURIComponent(manifest.version)}`,
    {
      cache: 'force-cache',
      signal,
    },
  );

  if (!placesResponse.ok) {
    throw new Error(`Failed to load places for "${locale}" (${placesResponse.status}).`);
  }

  const payload: unknown = await placesResponse.json();

  if (!isPlaceFeatureCollection(payload)) {
    throw new Error('The places dataset is not a valid GeoJSON FeatureCollection.');
  }

  placesCache.set(locale, payload);

  return payload;
}

function createSnapshot(locale: PlaceLocale): PlacesSnapshot {
  const cached = placesCache.get(locale);

  return cached
    ? {
      locale,
      data: cached,
      isLoading: false,
      isError: false,
    }
    : {
      locale,
      data: undefined,
      isLoading: true,
      isError: false,
    };
}

export function usePlaces(locale: PlaceLocale): PlacesState {
  const [snapshot, setSnapshot] = useState<PlacesSnapshot>(() => createSnapshot(locale));
  const state = snapshot.locale === locale ? snapshot : createSnapshot(locale);

  useEffect(() => {
    const cached = placesCache.get(locale);

    if (cached) {
      setSnapshot({
        locale,
        data: cached,
        isLoading: false,
        isError: false,
      });
      return;
    }

    const controller = new AbortController();

    setSnapshot({
      locale,
      data: undefined,
      isLoading: true,
      isError: false,
    });

    loadPlaces(locale, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setSnapshot({
            locale,
            data,
            isLoading: false,
            isError: false,
          });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setSnapshot({
            locale,
            data: undefined,
            isLoading: false,
            isError: true,
          });
        }
      });

    return () => controller.abort();
  }, [locale]);

  return state;
}
