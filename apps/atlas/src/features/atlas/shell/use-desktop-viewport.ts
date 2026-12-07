'use client';

import { useSyncExternalStore } from 'react';

/** Tailwind's `lg` breakpoint, where the place panel moves into the aside. */
const DESKTOP_VIEWPORT_QUERY = '(min-width: 64rem)';

function subscribe(onStoreChange: () => void) {
  const mediaQuery = window.matchMedia(DESKTOP_VIEWPORT_QUERY);

  mediaQuery.addEventListener('change', onStoreChange);

  return () => mediaQuery.removeEventListener('change', onStoreChange);
}

function getSnapshot() {
  return window.matchMedia(DESKTOP_VIEWPORT_QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

export function useDesktopViewport() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
