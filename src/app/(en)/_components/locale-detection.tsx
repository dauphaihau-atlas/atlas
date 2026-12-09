'use client';

import { useEffect } from 'react';

import { hasLocalePreference } from '@/i18n/locale-preference';

const VIETNAMESE_LANGUAGE_TAG = 'vi';

function prefersVietnamese(): boolean {
  const languages = navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language];

  return languages.some((tag) =>
    tag.toLowerCase().startsWith(VIETNAMESE_LANGUAGE_TAG),
  );
}

/**
 * Sends Vietnamese browsers from the unprefixed English entry page to `/vi/`.
 * An explicit choice from the language switcher wins, and any other language
 * keeps the English default.
 */
export function LocaleDetection() {
  useEffect(() => {
    if (hasLocalePreference() || !prefersVietnamese()) {
      return;
    }

    window.location.replace(
      `/vi/${window.location.search}${window.location.hash}`,
    );
  }, []);

  return null;
}
