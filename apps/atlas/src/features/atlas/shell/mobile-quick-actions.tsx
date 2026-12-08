'use client';

import type { JourneyFeatureCollection } from '@/domains/places';

import { JourneysMenu } from './header/journeys-menu';
import { SearchTrigger } from './header/search-trigger';

type MobileQuickActionsProps = {
  journeys: JourneyFeatureCollection | undefined;
  selectedJourneyId: string | null;
  onSelectJourney: (journeyId: string) => void;
  onClearJourney: () => void;
  searchOpen: boolean;
  onOpenSearch: () => void;
};

/** Floating map actions for touch viewports: journeys above search, bottom right. */
export function MobileQuickActions({
  journeys,
  selectedJourneyId,
  onSelectJourney,
  onClearJourney,
  searchOpen,
  onOpenSearch,
}: MobileQuickActionsProps) {
  return (
    <div className="pointer-events-none absolute right-3 bottom-[calc(3rem+env(safe-area-inset-bottom))] z-20 flex flex-col items-end gap-2 lg:hidden">
      <div className="pointer-events-auto">
        <JourneysMenu
          journeys={journeys}
          selectedJourneyId={selectedJourneyId}
          onSelectJourney={onSelectJourney}
          onClearJourney={onClearJourney}
          variant="floating"
        />
      </div>
      <div className="pointer-events-auto">
        <SearchTrigger
          variant="floating"
          expanded={searchOpen}
          onClick={onOpenSearch}
        />
      </div>
    </div>
  );
}
