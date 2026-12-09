'use client';

import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  useEffect, useId, useRef, useState,
} from 'react';

import { cn } from '@/shared/lib/utils';

import { CONFIDENCE_ORDER } from '@/domains/places';
import { MAP_COLORS } from '@/features/explore/map/map-config';

import { confidenceDotClassName } from './place-panel/confidence-badge';

type MapKeyProps = {
  journeySelected: boolean;
};

const toggleClassName =
  'pointer-events-auto inline-flex h-8 items-center gap-2 rounded-full border border-border bg-card/90 px-3 text-xs font-medium text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';
const panelClassName =
  'pointer-events-auto max-h-[55svh] w-80 max-w-full overflow-y-auto rounded-xl border border-border bg-card/95 p-4 shadow-md backdrop-blur';
const rowClassName =
  'mt-2.5 flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground';

/** Collapsible legend for marker confidence, groups, selection, and journeys. */
export function MapKey({ journeySelected }: MapKeyProps) {
  const translate = useTranslations('Atlas');
  const translateFilters = useTranslations('Filters');
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const scaleSlotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = scaleSlotRef.current;

    if (!slot) {
      return;
    }

    const adopted: Array<{ element: HTMLElement; parent: Node }> = [];

    const adopt = (element: HTMLElement) => {
      const parent = element.parentNode;

      if (!parent || parent === slot) {
        return;
      }

      adopted.push({ element, parent });
      slot.appendChild(element);
    };

    const scan = () => {
      const scale = document.querySelector<HTMLElement>('.maplibregl-ctrl-scale');

      if (scale) {
        adopt(scale);
      }
    };

    scan();

    const observer = new MutationObserver(scan);
    observer.observe(slot.closest('section') ?? document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();

      for (const { element, parent } of adopted) {
        if (parent.isConnected && element.parentNode === slot) {
          parent.appendChild(element);
        }
      }
    };
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }

      setOpen(false);
      toggleRef.current?.focus();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return (
    <div className="pointer-events-none absolute bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-3 z-10 flex max-w-[calc(100vw-1.5rem)] flex-col-reverse items-start gap-2">
      <div className="flex max-w-full items-center gap-2">
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className={toggleClassName}
        >
          <span aria-hidden className="flex items-center gap-1">
            {CONFIDENCE_ORDER.map((confidence) => (
              <span
                key={confidence}
                className={cn('size-2.5 rounded-full', confidenceDotClassName[confidence])}
              />
            ))}
          </span>
          {translate('mapKey.label')}
          <ChevronDown
            aria-hidden
            className={cn(
              'size-3.5 text-muted-foreground transition-transform',
              open && 'rotate-180',
            )}
          />
        </button>

        <div
          ref={scaleSlotRef}
          aria-hidden
          className="map-scale pointer-events-none inline-flex h-8 shrink-0 items-center rounded-full border border-border bg-card/90 px-2.5 text-[10px] font-medium text-muted-foreground shadow-sm backdrop-blur"
        />
      </div>

      {open
        ? (
          <div
            id={panelId}
            role="group"
            aria-label={translate('mapKey.label')}
            className={panelClassName}
          >
            <p className="text-xs font-semibold text-foreground">
              {translate('mapKey.confidenceIntro')}
            </p>

            <dl className="mt-2.5 flex flex-col gap-1.5">
              {CONFIDENCE_ORDER.map((confidence) => (
                <div
                  key={confidence}
                  className="flex items-baseline justify-between gap-3"
                >
                  <dt className="flex items-center gap-2 text-xs text-foreground">
                    <span
                      aria-hidden
                      className={cn(
                        'size-2.5 shrink-0 rounded-full',
                        confidenceDotClassName[confidence],
                      )}
                    />
                    {translateFilters(`confidenceLevels.${confidence}`)}
                  </dt>
                  <dd className="text-right text-[11px] text-muted-foreground">
                    {translate(`mapKey.support.${confidence}`)}
                  </dd>
                </div>
              ))}
            </dl>

            <div aria-hidden className="my-3 h-px bg-border" />

            <div className={cn(rowClassName, 'mt-0')}>
              <span
                aria-hidden
                className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-foreground bg-card text-[10px] font-medium text-foreground"
              >
                12
              </span>
              <p>{translate('mapKey.group')}</p>
            </div>

            <div className={rowClassName}>
              <span
                aria-hidden
                className="mt-0.5 size-4 shrink-0 rounded-full border border-foreground bg-card ring-2 ring-foreground/40 ring-offset-1 ring-offset-card"
              />
              <p>{translate('mapKey.groupRing')}</p>
            </div>

            <div className={rowClassName}>
              <span
                aria-hidden
                className="mt-1.5 size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: MAP_COLORS.activeGroup }}
              />
              <p>{translate('mapKey.selected')}</p>
            </div>

            {journeySelected
              ? (
                <div className={rowClassName}>
                  <span
                    aria-hidden
                    className="mt-2 h-0.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: MAP_COLORS.journey }}
                  />
                  <p>{translate('mapKey.journey')}</p>
                </div>
              )
              : null}

            <p className="mt-3 border-t border-border pt-3 text-[11px] leading-relaxed text-muted-foreground">
              <strong className="font-medium text-foreground">
                {translate('mapKey.keyboardLead')}
              </strong>
              {' '}
              {translate('mapKey.keyboardHint')}
            </p>
          </div>
        )
        : null}
    </div>
  );
}
