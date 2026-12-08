'use client';

import { SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { DrawerTrigger } from '@shared/components/ui/drawer';
import { cn } from '@shared/lib/utils';

import type {
  JourneyFeatureCollection,
  PendingPlace,
  PlaceFeatureCollection,
  PlaceSearchResult,
} from '@/domains/places';
import { Link } from '@/i18n/navigation';

import { JourneysMenu } from './journeys-menu';
import { SearchTrigger } from './search-trigger';
import { AtlasCommandPalette } from './command-palette';
import { DataSourcesSheet } from './data-sources-sheet';
import { LanguageSwitcher } from './language-switcher';
import { SupportCoffeeDialog } from './support-coffee-dialog';

const filterButtonClassName =
  'inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-lg border px-0 text-xs font-medium transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none sm:text-sm xl:w-auto xl:px-3';

type HeaderProps = {
  places: PlaceFeatureCollection | undefined;
  pending: PendingPlace[] | undefined;
  journeys: JourneyFeatureCollection | undefined;
  selectedJourneyId: string | null;
  onSelectPlace: (result: PlaceSearchResult) => void;
  onSelectJourney: (journeyId: string) => void;
  onClearJourney: () => void;
  activeFilterCount: number;
};

export function Header({
  places,
  pending,
  journeys,
  selectedJourneyId,
  onSelectPlace,
  onSelectJourney,
  onClearJourney,
  activeFilterCount,
}: HeaderProps) {
  const translate = useTranslations('Header');
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <header className="flex min-h-14 shrink-0 flex-wrap items-center gap-2 border-b border-border bg-surface px-3 py-2 sm:h-14 sm:flex-nowrap sm:gap-3 sm:px-4 sm:py-0">
      <Link href="/" className="flex shrink-0 flex-col leading-none">
        <span className="text-lg font-semibold tracking-tight text-foreground">
          {translate('brand')}
        </span>
        <span className="mt-1 text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
          {translate('brandSubtitle')}
        </span>
      </Link>

      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
        <SearchTrigger
          expanded={paletteOpen}
          onClick={() => setPaletteOpen(true)}
        />
        <JourneysMenu
          journeys={journeys}
          selectedJourneyId={selectedJourneyId}
          onSelectJourney={onSelectJourney}
          onClearJourney={onClearJourney}
        />
        <DrawerTrigger
          render={(
            <button
              type="button"
              aria-label={activeFilterCount > 0
                ? `${translate('filters')} ${activeFilterCount}`
                : translate('filters')}
              className={cn(
                filterButtonClassName,
                activeFilterCount > 0
                  ? 'border-primary bg-primary text-primary-foreground hover:bg-primary/80'
                  : 'border-border bg-card text-foreground hover:bg-muted',
              )}
            />
          )}
        >
          <SlidersHorizontal aria-hidden className="size-4 shrink-0" />
          <span className="hidden xl:inline">{translate('filters')}</span>
          {activeFilterCount > 0
            ? (
              <span className="hidden min-w-5 items-center justify-center rounded-full bg-card px-1.5 py-0.5 text-[10px] font-semibold text-foreground xl:inline-flex">
                {activeFilterCount}
              </span>
            )
            : null}
        </DrawerTrigger>
        <LanguageSwitcher />
        <DataSourcesSheet />
        <SupportCoffeeDialog />
      </div>

      <AtlasCommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        places={places}
        pending={pending}
        journeys={journeys}
        onSelectPlace={onSelectPlace}
        onSelectJourney={onSelectJourney}
      />
    </header>
  );
}
