import type {
  JourneyFeatureCollection,
  PlaceConfidence,
  PlaceFeatureCollection,
  PlaceLineFeatureCollection,
} from '@/domains/places';

export type MapCanvasProps = {
  places: PlaceFeatureCollection | undefined;
  lines: PlaceLineFeatureCollection | undefined;
  journeys: JourneyFeatureCollection | undefined;
  selectedSlug: string | null;
  selectedJourneyId: string | null;
  activePointSlugs: readonly string[] | null;
  onSelectPlace: (slug: string) => void;
  onSelectPointGroup: (slugs: string[]) => void;
  className?: string;
};

export type JourneyStopCollection = {
  type: 'FeatureCollection';
  features: {
    type: 'Feature';
    id: string;
    geometry: { type: 'Point'; coordinates: [number, number] };
    properties: {
      slug: string;
      name: string;
      order: number;
      label: string;
      confidence: PlaceConfidence;
      selected: 0 | 1;
    };
  }[];
};
