'use client';

import { useTranslations } from 'next-intl';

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

const disabledControlClassName =
  'inline-flex h-9 items-center rounded-full border border-border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors aria-disabled:cursor-not-allowed aria-disabled:opacity-50 sm:text-sm';

type HeaderProps = {
  places: PlaceFeatureCollection | undefined;
  pending: PendingPlace[] | undefined;
  journeys: JourneyFeatureCollection | undefined;
  selectedJourneyId: string | null;
  onSelectPlace: (result: PlaceSearchResult) => void;
  onSelectJourney: (journeyId: string) => void;
  onClearJourney: () => void;
};

export function Header({
  places,
  pending,
  journeys,
  selectedJourneyId,
  onSelectPlace,
  onSelectJourney,
  onClearJourney,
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
