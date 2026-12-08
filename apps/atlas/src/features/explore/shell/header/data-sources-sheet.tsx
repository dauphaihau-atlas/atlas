'use client';

import { Database } from 'lucide-react';
import { useTranslations } from 'next-intl';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@shared/components/ui/sheet';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@shared/components/ui/tooltip';

const SECTION_KEYS = ['openbible', 'openstreetmap', 'editorial'] as const;

const triggerClassName =
  'inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';

export function DataSourcesSheet() {
  const translate = useTranslations('DataSources');
  const headerTranslate = useTranslations('Header');

  return (
    <Sheet>
      <Tooltip>
        <TooltipTrigger
          render={(
            <SheetTrigger
              render={(
                <button
                  type="button"
                  aria-label={headerTranslate('dataSources')}
                  className={triggerClassName}
                />
              )}
            >
              <Database aria-hidden className="size-4 shrink-0" />
            </SheetTrigger>
          )}
        />
        <TooltipContent>{headerTranslate('dataSources')}</TooltipContent>
      </Tooltip>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto sm:max-w-md"
      >
        <SheetHeader>
          <SheetTitle>{translate('title')}</SheetTitle>
          <SheetDescription>{translate('description')}</SheetDescription>
        </SheetHeader>

        <div className="space-y-4 px-4 pb-6">
          <p className="text-sm leading-6 text-muted-foreground">
            {translate('intro')}
          </p>

          <ul className="space-y-4">
            {SECTION_KEYS.map((key) => (
              <li
                key={key}
                className="rounded-xl border border-border bg-surface p-4"
              >
                <h3 className="text-sm font-semibold text-foreground">
                  {translate(`sections.${key}.title`)}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {translate(`sections.${key}.body`)}
                </p>
                <p className="mt-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  {translate('licenseLabel')}
                  {': '}
                  {translate(`sections.${key}.license`)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
}
