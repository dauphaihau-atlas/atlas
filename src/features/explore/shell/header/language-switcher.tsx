'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { cn } from '@/shared/lib/utils';

import { rememberLocale } from '@/i18n/locale-preference';
import { usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

function localeHref(locale: string, pathname: string, search: string) {
  const path = locale === routing.defaultLocale
    ? pathname
    : pathname === '/' ? `/${locale}/` : `/${locale}${pathname}`;

  return search ? `${path}?${search}` : path;
}

const localeLabel: Record<string, string> = { en: 'EN', vi: 'VN' };

const linkClassName =
  'inline-flex h-8 min-w-9 items-center justify-center rounded-md px-2 text-xs font-semibold transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';

export function LanguageSwitcher() {
  const translate = useTranslations('LanguageSwitcher');
  const locale = useLocale();
  const pathname = usePathname();
  const search = useSearchParams().toString();

  return (
    <nav
      aria-label={translate('label')}
      className="flex h-9 items-center rounded-lg bg-muted p-0.5"
    >
      {routing.locales.map((value) => {
        const active = value === locale;
        const name = translate(value);

        return (
          <Tooltip key={value}>
            <TooltipTrigger
              render={
                <Link
                  href={localeHref(value, pathname, search)}
                  hrefLang={value}
                  lang={value}
                  aria-label={name}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => rememberLocale(value)}
                  className={cn(
                    linkClassName,
                    active
                      ? 'bg-card text-foreground shadow-sm ring-1 ring-border/70'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <span aria-hidden>
                    {localeLabel[value] ?? value.toUpperCase()}
                  </span>
                </Link>
              }
            />
            <TooltipContent>{name}</TooltipContent>
          </Tooltip>
        );
      })}
    </nav>
  );
}
