'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import { usePlaces, type PlaceLocale } from '@/domains/places';
import { MapCanvas } from '@/features/atlas/map';
import { routing } from '@/i18n/routing';

import { AtlasHeader } from './atlas-header';
import { AtlasPlacePanel } from './atlas-place-panel';

function AtlasShellFallback() {
  const translate = useTranslations('Atlas');

  return (
    <div className="flex h-svh items-center justify-center bg-background">
      <span role="status" className="text-sm text-muted-foreground">
        {translate('loadingPlaces')}
      </span>
    </div>
  );
}

function AtlasShellContent() {
  const translate = useTranslations('Atlas');
  const locale = useLocale();
  const query = usePlaces(
    (routing.locales.some((value) => value === locale)
      ? locale
      : routing.defaultLocale) as PlaceLocale,
  );
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const selectedSlug = params.get('place');
  const selectedPlace = selectedSlug
    ? query.data?.features.find(
      (feature) => feature.properties.slug === selectedSlug,
    )
    : undefined;
  const panelLoading = Boolean(selectedSlug) && query.isLoading;

  function updatePlaceParam(slug: string | null) {
    const nextParams = new URLSearchParams(params.toString());

    if (slug) {
      nextParams.set('place', slug);
    }
    else {
      nextParams.delete('place');
    }

    const queryString = nextParams.toString();

    router.replace(
      queryString ? `${pathname}?${queryString}` : pathname,
      { scroll: false },
    );
  }

  const selectPlace = (slug: string) => {
    updatePlaceParam(slug);
  };

  const clearSelection = () => {
    updatePlaceParam(null);
  };

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-background text-foreground">
      <AtlasHeader />

      <div className="flex min-h-0 flex-1">
        <section
          aria-label={translate('mapLabel')}
          className="relative min-w-0 flex-1"
        >
          <div data-testid="atlas-map" className="absolute inset-0">
            <MapCanvas
              places={query.data}
              selectedSlug={selectedSlug}
              onSelectPlace={selectPlace}
              className="absolute inset-0"
            />
          </div>

          {query.data
            ? (
              <div className="pointer-events-none absolute top-3 left-3 z-10 rounded-full border border-border bg-card/90 px-3 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur">
                {translate('placesCount', { count: query.data.features.length })}
              </div>
            )
            : null}

          {query.isLoading
            ? (
              <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex justify-center px-3">
                <span
                  role="status"
                  className="rounded-full border border-border bg-card/90 px-3 py-1 text-xs text-muted-foreground shadow-sm backdrop-blur"
                >
                  {translate('loadingPlaces')}
                </span>
              </div>
            )
            : null}

          {query.isError
            ? (
              <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex justify-center px-3">
                <span
                  role="alert"
                  className="rounded-full border border-border bg-card/90 px-3 py-1 text-xs text-muted-foreground shadow-sm backdrop-blur"
                >
                  {translate('placesLoadError')}
                </span>
              </div>
            )
            : null}
        </section>

        <aside className="hidden w-[380px] shrink-0 border-l border-border lg:block">
          <AtlasPlacePanel
            place={selectedPlace}
            isLoading={panelLoading}
            onClose={clearSelection}
            className="h-full"
          />
        </aside>
      </div>

      {selectedSlug
        ? (
          <div className="fixed inset-x-0 bottom-0 z-40 max-h-[65svh] overflow-hidden border-t border-border bg-card shadow-lg lg:hidden">
            <AtlasPlacePanel
              place={selectedPlace}
              isLoading={panelLoading}
              onClose={clearSelection}
              className="max-h-[65svh]"
            />
          </div>
        )
        : null}
    </div>
  );
}

export function AtlasShell() {
  return (
    <Suspense fallback={<AtlasShellFallback />}>
      <AtlasShellContent />
    </Suspense>
  );
}
