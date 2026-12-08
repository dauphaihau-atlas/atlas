'use client';

import { useSyncExternalStore } from 'react';

const COMPACT_VIEWPORT_QUERY = '(max-width: 639px)';

function subscribe(onStoreChange: () => void) {
  const mediaQuery = window.matchMedia(COMPACT_VIEWPORT_QUERY);

  mediaQuery.addEventListener('change', onStoreChange);

  return () => mediaQuery.removeEventListener('change', onStoreChange);
}

function getSnapshot() {
  return window.matchMedia(COMPACT_VIEWPORT_QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

export function useCompactViewport() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
