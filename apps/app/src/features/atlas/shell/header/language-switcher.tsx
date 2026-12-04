'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';

import { rememberLocale } from '@/i18n/locale-preference';
import { usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

function localeHref(locale: string, pathname: string, search: string) {
  const path = locale === routing.defaultLocale
    ? pathname
    : pathname === '/' ? `/${locale}/` : `/${locale}${pathname}`;

  return search ? `${path}?${search}` : path;
}

export function LanguageSwitcher() {
  const translate = useTranslations('LanguageSwitcher');
  const locale = useLocale();
  const pathname = usePathname();
  const search = useSearchParams().toString();

  return (
    <nav
      aria-label={translate('label')}
      className="flex items-center gap-1 rounded-full border border-border bg-card/80 px-2 py-1 text-xs backdrop-blur"
    >
      {routing.locales.map((value) => (
        <Link
          key={value}
          href={localeHref(value, pathname, search)}
          hrefLang={value}
          onClick={() => rememberLocale(value)}
          aria-current={value === locale ? 'true' : undefined}
          className={
            value === locale
              ? 'rounded-full bg-muted px-2 py-0.5 font-semibold text-foreground'
              : 'rounded-full px-2 py-0.5 text-muted-foreground transition-colors hover:text-foreground'
          }
        >
          {translate(value)}
        </Link>
      ))}
    </nav>
  );
}
