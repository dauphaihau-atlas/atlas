import type {
  JourneyFeatureCollection,
  PlaceFeature,
  PlaceLocale,
  SelectedPlace,
} from '@/domains/places';

export type JourneyGuide = {
  name: string;
  stopIndex: number;
  stopCount: number;
  onPrevious: () => void;
  onNext: () => void;
};

export type PlacePanelProps = {
  place: SelectedPlace | undefined;
  places: readonly PlaceFeature[] | undefined;
  locale: PlaceLocale;
  journeyGuide?: JourneyGuide;
  onSelectPlace: (slug: string) => void;
  onClose: () => void;
  backLabel?: string;
  showListClose?: boolean;
  className?: string;
  focusListToken?: number;
  journeyName?: string;
  onClearJourney?: () => void;
  journeys: JourneyFeatureCollection | undefined;
  onSelectJourney: (journeyId: string) => void;
  activeJourneyId?: string;
};
