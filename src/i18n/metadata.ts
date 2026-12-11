import type { Metadata, Viewport } from 'next';
import { getTranslations } from 'next-intl/server';

import { routing } from './routing';

/** Shrinks the layout viewport for the mobile keyboard so bottom sheets stay above it. */
export const layoutViewport: Viewport = {
  interactiveWidget: 'resizes-content',
};

function localePath(locale: string, path: string) {
  const suffix = path === '/' ? '' : `${path.replace(/^\/+|\/+$/g, '')}/`;

  return locale === routing.defaultLocale
    ? suffix === '' ? '/' : `/${suffix}`
    : suffix === '' ? `/${locale}/` : `/${locale}/${suffix}`;
}

export async function layoutMetadata(locale: string): Promise<Metadata> {
  const translate = await getTranslations({ locale, namespace: 'Metadata' });

  return {
    title: {
      default: translate('title'),
      template: '%s · Atlas',
    },
    description: translate('description'),
  };
}

export async function pageMetadata(
  locale: string,
  path: string,
  namespace: string,
): Promise<Metadata> {
  const translate = await getTranslations({ locale, namespace });
  const languages = Object.fromEntries(
    routing.locales.map((value) => [value, localePath(value, path)]),
  );

  return {
    title: translate('title'),
    description: translate('description'),
    alternates: {
      canonical: localePath(locale, path),
      languages,
    },
  };
}
