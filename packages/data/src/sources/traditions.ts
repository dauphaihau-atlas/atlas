import type { Tradition } from '../schema';

/**
 * Illustrative traditional sites. Jerusalem carries two competing claims so
 * consumers can exercise multiple traditions for one place.
 */
export const TRADITIONS: Tradition[] = [
  {
    id: 'tradition-holy-sepulchre',
    placeSlug: 'jerusalem',
    claim: { vi: 'Mộ Thánh', en: 'The Holy Sepulchre' },
    siteName: 'Church of the Holy Sepulchre',
    confidence: 'high',
  },
  {
    id: 'tradition-garden-tomb',
    placeSlug: 'jerusalem',
    claim: { vi: 'Mộ trong vườn', en: 'The Garden Tomb' },
    siteName: 'Garden Tomb',
    confidence: 'low',
  },
  {
    id: 'tradition-nativity',
    placeSlug: 'bethlehem',
    claim: { vi: 'Nhà thờ Giáng Sinh', en: 'The Nativity' },
    siteName: 'Church of the Nativity',
    confidence: 'high',
  },
  {
    id: 'tradition-annunciation',
    placeSlug: 'nazareth',
    claim: { vi: 'Truyền Tin', en: 'The Annunciation' },
    siteName: 'Basilica of the Annunciation',
    confidence: 'high',
  },
];
