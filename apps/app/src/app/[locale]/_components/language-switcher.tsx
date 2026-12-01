'use client';

import { useLocale, useTranslations } from 'next-intl';

import { Link, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

export function LanguageSwitcher() {
  const translate = useTranslations('LanguageSwitcher');
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <nav
      aria-label={translate('label')}
      className="flex items-center gap-1 rounded-full border border-border bg-background/80 px-2 py-1 text-xs backdrop-blur"
    >
      {routing.locales.map((value) => (
        <Link
          key={value}
          href={pathname}
          locale={value}
          hrefLang={value}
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
