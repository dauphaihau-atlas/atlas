'use client';

import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';

import { LanguageSwitcher } from './language-switcher';

const disabledControlClassName =
  'inline-flex h-9 items-center rounded-full border border-border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors aria-disabled:cursor-not-allowed aria-disabled:opacity-50 sm:text-sm';

export function AtlasHeader() {
  const translate = useTranslations('Header');

  return (
    <header className="flex min-h-14 shrink-0 flex-wrap items-center gap-2 border-b border-border bg-background px-3 py-2 sm:h-14 sm:flex-nowrap sm:gap-3 sm:px-4 sm:py-0">
      <Link href="/" className="flex shrink-0 flex-col leading-none">
        <span className="text-lg font-semibold tracking-tight text-foreground">
          {translate('brand')}
        </span>
        <span className="mt-1 text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
          {translate('brandSubtitle')}
        </span>
      </Link>

      <div className="relative order-last w-full sm:order-none sm:ml-3 sm:w-auto sm:max-w-md sm:flex-1">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="search"
          disabled
          aria-label={translate('searchUnavailable')}
          placeholder={translate('searchPlaceholder')}
          className="h-9 w-full rounded-full border border-border bg-muted/60 pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-70"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          disabled
          aria-disabled="true"
          className={disabledControlClassName}
        >
          {translate('journeys')}
        </button>
        <button
          type="button"
          disabled
          aria-disabled="true"
          className={disabledControlClassName}
        >
          {translate('filters')}
        </button>
        <LanguageSwitcher />
      </div>
    </header>
  );
}
