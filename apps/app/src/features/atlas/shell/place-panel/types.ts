import type { PlaceLocale, SelectedPlace } from '@/domains/places';

export type JourneyGuide = {
  name: string;
  stopIndex: number;
  stopCount: number;
  onPrevious: () => void;
  onNext: () => void;
};

export type PlacePanelProps = {
  place: SelectedPlace | undefined;
  locale: PlaceLocale;
  isLoading: boolean;
  journeyGuide?: JourneyGuide;
  onClose: () => void;
  className?: string;
};
