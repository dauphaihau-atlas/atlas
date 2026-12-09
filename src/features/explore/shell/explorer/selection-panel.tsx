'use client';

import type {
  JourneyFeatureCollection,
  PlaceFeature,
  PlaceLocale,
  SelectedPlace,
} from '@/domains/places';

import { PlacePanel, SamePointPanel } from '../place-panel';
import type { JourneyGuide } from '../place-panel';

type SelectionPanelProps = {
  selectedPlace: SelectedPlace | undefined;
  selectedPlaceFromSamePoint: boolean;
  samePointPlaces: readonly PlaceFeature[];
  places: readonly PlaceFeature[] | undefined;
  locale: PlaceLocale;
  journeys: JourneyFeatureCollection | undefined;
  selectedJourneyId: string | null;
  selectedJourneyName: string | undefined;
  journeyGuide: JourneyGuide | undefined;
  focusListToken: number;
  backLabel: string | undefined;
  showListClose?: boolean;
  className: string;
  onSelectPlace: (slug: string) => void;
  onSelectSamePointPlace: (slug: string) => void;
  onSelectJourney: (journeyId: string) => void;
  onClearJourney: () => void;
  onBackToSamePoint: () => void;
  onCloseSamePoint: () => void;
  onCloseSelection: () => void;
};

export function SelectionPanel({
  selectedPlace,
  selectedPlaceFromSamePoint,
  samePointPlaces,
  places,
  locale,
  journeys,
  selectedJourneyId,
  selectedJourneyName,
  journeyGuide,
  focusListToken,
  backLabel,
  showListClose = false,
  className,
  onSelectPlace,
  onSelectSamePointPlace,
  onSelectJourney,
  onClearJourney,
  onBackToSamePoint,
  onCloseSamePoint,
  onCloseSelection,
}: SelectionPanelProps) {
  if (selectedPlaceFromSamePoint) {
    return (
      <PlacePanel
        place={selectedPlace}
        places={places}
        locale={locale}
        journeys={journeys}
        onSelectJourney={onSelectJourney}
        activeJourneyId={selectedJourneyId ?? undefined}
        journeyGuide={journeyGuide}
        journeyName={selectedJourneyName}
        onClearJourney={onClearJourney}
        onSelectPlace={onSelectPlace}
        onClose={onBackToSamePoint}
        backLabel={backLabel}
        showListClose={showListClose}
        focusListToken={focusListToken}
        className={className}
      />
    );
  }

  if (samePointPlaces.length > 1) {
    return (
      <SamePointPanel
        places={samePointPlaces}
        locale={locale}
        onSelectPlace={onSelectSamePointPlace}
        onClose={onCloseSamePoint}
        className={className}
      />
    );
  }

  return (
    <PlacePanel
      place={selectedPlace}
      places={places}
      locale={locale}
      journeys={journeys}
      onSelectJourney={onSelectJourney}
      activeJourneyId={selectedJourneyId ?? undefined}
      journeyGuide={journeyGuide}
      journeyName={selectedJourneyName}
      onClearJourney={onClearJourney}
      onSelectPlace={onSelectPlace}
      onClose={onCloseSelection}
      showListClose={showListClose}
      focusListToken={focusListToken}
      className={className}
    />
  );
}
