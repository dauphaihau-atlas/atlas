/**
 * The cookie next-intl uses for an explicit locale choice. With static export
 * there is no server request to read it, so the browser reads and writes it.
 */
export const LOCALE_COOKIE = 'NEXT_LOCALE';

const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function hasLocalePreference(): boolean {
  return document.cookie
    .split(';')
    .some((entry) => entry.trim().startsWith(`${LOCALE_COOKIE}=`));
}

export function rememberLocale(locale: string): void {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
}
