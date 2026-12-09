'use client';

import { Info } from 'lucide-react';
import { useTranslations } from 'next-intl';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/shared/components/ui/sheet';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';

const STEP_KEYS = ['find', 'journey', 'passages'] as const;
const SOURCE_KEYS = ['openbible', 'openstreetmap', 'editorial'] as const;

const triggerClassName =
  'inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';

export function AboutSheet() {
  const translate = useTranslations('About');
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
                  aria-label={headerTranslate('about')}
                  className={triggerClassName}
                />
              )}
            >
              <Info aria-hidden className="size-4 shrink-0" />
            </SheetTrigger>
          )}
        />
        <TooltipContent>{headerTranslate('about')}</TooltipContent>
      </Tooltip>
      <SheetContent
        side="right"
        className="w-full gap-0 sm:max-w-xl"
      >
        <SheetHeader className="shrink-0 border-b border-border px-6 pt-5 pr-14 pb-4">
          <SheetTitle className="font-serif text-3xl leading-tight font-medium tracking-tight">
            {translate('title')}
          </SheetTitle>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-6 pt-4 pb-8">
          <p className="text-sm leading-6 text-muted-foreground">
            {translate('intro')}
          </p>

          <section>
            <h3 className="font-serif text-2xl leading-tight font-medium tracking-tight text-foreground">
              {translate('guide.title')}
            </h3>
            <ol className="mt-4 flex flex-col gap-4">
              {STEP_KEYS.map((key, index) => (
                <li key={key} className="flex gap-3">
                  <span
                    aria-hidden
                    className="w-6 shrink-0 pt-0.5 text-xs font-semibold text-muted-foreground tabular-nums"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">
                      {translate(`guide.steps.${key}.title`)}
                    </h4>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {translate(`guide.steps.${key}.body`)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h3 className="font-serif text-2xl leading-tight font-medium tracking-tight text-foreground">
              {translate('reading.title')}
            </h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {translate('reading.body')}
            </p>
          </section>

          <section>
            <h3 className="font-serif text-2xl leading-tight font-medium tracking-tight text-foreground">
              {translate('data.title')}
            </h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {translate('data.body')}
            </p>
            <ul className="mt-4 flex flex-col gap-3">
              {SOURCE_KEYS.map((key) => (
                <li
                  key={key}
                  className="rounded-xl border border-border bg-surface p-4"
                >
                  <h4 className="text-sm font-semibold text-foreground">
                    {translate(`data.sources.${key}.title`)}
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {translate(`data.sources.${key}.body`)}
                  </p>
                  <p className="mt-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {translate('data.licenseLabel')}
                    {': '}
                    {translate(`data.sources.${key}.license`)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <p className="border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
            {translate('footnote')}
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
