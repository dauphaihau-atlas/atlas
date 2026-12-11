'use client';

import { useSyncExternalStore } from 'react';

/**
 * Height of the visual viewport. Unlike `dvh`, it shrinks when the mobile
 * keyboard opens, so bottom sheets can stay above it on iOS Safari.
 */
function subscribe(onStoreChange: () => void) {
  const viewport = window.visualViewport;

  if (!viewport) {
    return () => {};
  }

  viewport.addEventListener('resize', onStoreChange);
  viewport.addEventListener('scroll', onStoreChange);

  return () => {
    viewport.removeEventListener('resize', onStoreChange);
    viewport.removeEventListener('scroll', onStoreChange);
  };
}

function getSnapshot() {
  return Math.round(window.visualViewport?.height ?? window.innerHeight);
}

function getServerSnapshot() {
  return 0;
}

export function useVisualViewportHeight() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
