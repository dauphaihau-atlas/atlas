'use client';

import { useEffect, useState } from 'react';

import type { PlaceLocale } from './places/places-types';

export type DatasetKey =
  | 'places'
  | 'placeDetails'
  | 'modernSites'
  | 'pending'
  | 'lines'
  | 'books'
  | 'journeys'
  | 'references'
  | 'facets';

type DatasetManifestEntry = {
  locales?: Partial<Record<PlaceLocale, string>>;
  path?: string;
};

export type DataManifest = {
  schemaVersion: number;
  version: string;
  defaultLocale?: string;
  datasets?: Partial<Record<DatasetKey, DatasetManifestEntry>>;
};

export type DatasetState<T> = {
  data: T | undefined;
  isLoading: boolean;
  isError: boolean;
};

type DatasetSnapshot<T> = DatasetState<T> & {
  key: string;
  enabled: boolean;
};

export type DatasetGuard<T> = (value: unknown) => value is T;

const MANIFEST_PATH = '/data/manifest.json';

// Immutable once loaded, so every consumer shares one manifest and one copy of
// each dataset per locale.
let manifestCache: DataManifest | undefined;
let manifestRequest: Promise<DataManifest> | undefined;

const datasetCache = new Map<string, unknown>();
const datasetRequests = new Map<string, Promise<unknown>>();

function datasetCacheKey(dataset: DatasetKey, locale: PlaceLocale | undefined) {
  return `${dataset}:${locale ?? 'shared'}`;
}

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

async function getManifest(): Promise<DataManifest> {
  if (manifestCache) {
    return manifestCache;
  }

  manifestRequest ??= fetch(MANIFEST_PATH, { cache: 'no-cache' })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Failed to load the data manifest (${response.status}).`);
      }

      const manifest: unknown = await response.json();

      if (!isDataManifest(manifest)) {
        throw new Error('The data manifest has an unexpected shape.');
      }

      manifestCache = manifest;

      return manifest;
    })
    .catch((error: unknown) => {
      manifestRequest = undefined;
      throw error;
    });

  return manifestRequest;
}

function readDatasetPath(
  manifest: DataManifest,
  dataset: DatasetKey,
  locale: PlaceLocale | undefined,
) {
  const entry = manifest.datasets?.[dataset];

  if (!entry) {
    return undefined;
  }

  if (locale === undefined) {
    return typeof entry.path === 'string' && entry.path.length > 0
      ? entry.path
      : undefined;
  }

  const path = entry.locales?.[locale];

  return typeof path === 'string' && path.length > 0 ? path : undefined;
}

function readCachedDataset<T>(key: string) {
  return datasetCache.get(key) as T | undefined;
}

async function loadDataset<T>(
  dataset: DatasetKey,
  locale: PlaceLocale | undefined,
  guard: DatasetGuard<T>,
): Promise<T> {
  const key = datasetCacheKey(dataset, locale);
  const cached = readCachedDataset<T>(key);

  if (cached) {
    return cached;
  }

  const inFlight = datasetRequests.get(key) as Promise<T> | undefined;

  if (inFlight) {
    return inFlight;
  }

  const request = (async () => {
    const manifest = await getManifest();
    const path = readDatasetPath(manifest, dataset, locale);

    if (!path) {
      throw new Error(
        `The data manifest has no ${dataset} dataset for "${locale ?? 'shared'}".`,
      );
    }

    const separator = path.includes('?') ? '&' : '?';
    const response = await fetch(
      `${path}${separator}v=${encodeURIComponent(manifest.version)}`,
      { cache: 'force-cache' },
    );

    if (!response.ok) {
      throw new Error(
        `Failed to load the ${dataset} dataset (${response.status}).`,
      );
    }

    const payload: unknown = await response.json();

    if (!guard(payload)) {
      throw new Error(`The ${dataset} dataset has an unexpected shape.`);
    }

    datasetCache.set(key, payload);

    return payload as T;
  })();

  datasetRequests.set(key, request);

  try {
    return await request;
  }
  finally {
    datasetRequests.delete(key);
  }
}

function createSnapshot<T>(
  key: string,
  enabled: boolean,
  data: T | undefined,
): DatasetSnapshot<T> {
  return {
    key,
    enabled,
    data,
    isLoading: enabled && data === undefined,
    isError: false,
  };
}

function useDataset<T>(
  dataset: DatasetKey,
  locale: PlaceLocale | undefined,
  guard: DatasetGuard<T>,
  enabled: boolean,
): DatasetState<T> {
  const key = datasetCacheKey(dataset, locale);
  const [snapshot, setSnapshot] = useState<DatasetSnapshot<T>>(() => (
    createSnapshot(key, enabled, readCachedDataset<T>(key))
  ));
  const state = snapshot.key === key && snapshot.enabled === enabled
    ? snapshot
    : createSnapshot(key, enabled, readCachedDataset<T>(key));

  useEffect(() => {
    const cached = readCachedDataset<T>(key);

    if (!enabled) {
      setSnapshot(createSnapshot(key, false, cached));
      return;
    }

    if (cached) {
      setSnapshot(createSnapshot(key, true, cached));
      return;
    }

    const controller = new AbortController();

    setSnapshot({
      key,
      enabled: true,
      data: undefined,
      isLoading: true,
      isError: false,
    });

    loadDataset(dataset, locale, guard)
      .then((data) => {
        if (!controller.signal.aborted) {
          setSnapshot(createSnapshot(key, true, data));
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setSnapshot({
            key,
            enabled: true,
            data: undefined,
            isLoading: false,
            isError: true,
          });
        }
      });

    return () => controller.abort();
  }, [dataset, enabled, guard, key, locale]);

  return state;
}

/** The manifest's content version, once the manifest has loaded. */
export function useDataVersion(): string | undefined {
  const [version, setVersion] = useState<string | undefined>(
    () => manifestCache?.version,
  );

  useEffect(() => {
    let active = true;

    getManifest()
      .then((manifest) => {
        if (active) {
          setVersion(manifest.version);
        }
      })
      .catch(() => {
        // The report dialog omits the version; dataset errors surface elsewhere.
      });

    return () => {
      active = false;
    };
  }, []);

  return version;
}

/** A localized dataset from the manifest, cached per dataset and locale. */
export function useLocaleDataset<T>(
  dataset: DatasetKey,
  guard: DatasetGuard<T>,
  locale: PlaceLocale,
  enabled = true,
): DatasetState<T> {
  return useDataset(dataset, locale, guard, enabled);
}

/** A locale-independent dataset from the manifest (currently `references`). */
export function useSharedDataset<T>(
  dataset: DatasetKey,
  guard: DatasetGuard<T>,
  enabled = true,
): DatasetState<T> {
  return useDataset(dataset, undefined, guard, enabled);
}
