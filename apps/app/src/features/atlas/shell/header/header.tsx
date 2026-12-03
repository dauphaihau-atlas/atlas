'use client';

import { useTranslations } from 'next-intl';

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
import { Search } from './search';
import { LanguageSwitcher } from './language-switcher';

const filterButtonClassName =
  'inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none sm:text-sm';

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
  const selectedJourney = selectedJourneyId
    ? journeys?.features.find((feature) => feature.properties.id === selectedJourneyId)
    : undefined;
  const journeyStopSlugs = selectedJourney?.properties.stops.map((stop) => stop.slug);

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

      <Search
        places={places}
        pending={pending}
        scopeSlugs={journeyStopSlugs}
        onSelect={onSelectPlace}
      />

      <div className="ml-auto flex items-center gap-2">
        <JourneysMenu
          journeys={journeys}
          placeCount={places?.features.length ?? 0}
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
                  : 'border-border bg-background text-foreground hover:bg-muted',
              )}
            />
          )}
        >
          {translate('filters')}
          {activeFilterCount > 0
            ? (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-background px-1.5 py-0.5 text-[10px] font-semibold text-foreground">
                {activeFilterCount}
              </span>
            )
            : null}
        </DrawerTrigger>
        <LanguageSwitcher />
      </div>
    </header>
  );
}
