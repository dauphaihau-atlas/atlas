'use client';

import { Search as SearchIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Kbd } from '@/shared/components/ui/kbd';

type SearchTriggerProps = {
  expanded?: boolean;
  onClick: () => void;
  variant?: 'header' | 'floating';
};

export function SearchTrigger({
  expanded = false,
  onClick,
  variant = 'header',
}: SearchTriggerProps) {
  const translate = useTranslations('Header');

  if (variant === 'floating') {
    return (
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={expanded}
        aria-label={translate('searchLabel')}
        onClick={onClick}
        className="flex size-12 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-lg shadow-foreground/10 transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <SearchIcon aria-hidden className="size-5 shrink-0" />
      </button>
    );
  }

  return (
    <div className="relative w-9 shrink-0 xl:w-60">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={expanded}
        aria-label={translate('searchLabel')}
        onClick={onClick}
        className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-border bg-card px-0 text-left text-sm text-muted-foreground transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none xl:justify-start xl:pr-2.5 xl:pl-9"
      >
        <SearchIcon
          aria-hidden
          className="pointer-events-none size-4 shrink-0 text-muted-foreground xl:absolute xl:top-1/2 xl:left-3 xl:-translate-y-1/2"
        />
        <span className="hidden truncate xl:inline">
          {translate('searchPlaceholder')}
        </span>
        <span className="ml-auto hidden shrink-0 xl:inline-flex pointer-coarse:hidden">
          <Kbd>{'\u2318K'}</Kbd>
        </span>
      </button>
    </div>
  );
}
