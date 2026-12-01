import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { routing } from './routing';

export async function pageMetadata(
  locale: string,
  path: string,
  namespace: string,
): Promise<Metadata> {
  const translate = await getTranslations({ locale, namespace });
  const suffix = path === '/' ? '' : path;
  const languages = Object.fromEntries(
    routing.locales.map((value) => [value, `/${value}${suffix}`]),
  );

  return {
    title: translate('title'),
    description: translate('description'),
    alternates: {
      canonical: `/${locale}${suffix}`,
      languages,
    },
  };
}
