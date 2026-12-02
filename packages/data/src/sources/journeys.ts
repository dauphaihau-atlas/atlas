import type { Journey } from '../schema';

/**
 * Illustrative itineraries. Stops are ordered mapped place slugs; a journey
 * line is drawn through their primary-site coordinates.
 */
export const JOURNEYS: Journey[] = [
  {
    id: 'exodus',
    name: { vi: 'Cuộc xuất hành', en: 'The Exodus' },
    description: {
      vi: 'Từ Ram-se qua Xi-nai đến Giê-ri-cô.',
      en: 'From Rameses through Sinai to Jericho.',
    },
    stopSlugs: ['rameses', 'sinai', 'jericho'],
    referenceIds: ['ref-rameses-exodus', 'ref-sinai-covenant', 'ref-jericho-fall'],
  },
  {
    id: 'pauline-mission',
    name: { vi: 'Hành trình thánh Phao-lô', en: 'Pauline Mission' },
    description: {
      vi: 'Từ An-ti-ốt qua Ê-phê-sô, A-thên, Cô-rinh-tô đến Rô-ma.',
      en: 'From Antioch through Ephesus, Athens and Corinth to Rome.',
    },
    stopSlugs: ['antioch', 'ephesus', 'athens', 'corinth', 'rome'],
    referenceIds: [
      'ref-antioch-sent',
      'ref-ephesus-paul',
      'ref-athens-areopagus',
      'ref-corinth-paul',
      'ref-rome-paul',
    ],
  },
  {
    id: 'holy-family',
    name: { vi: 'Hành trình Thánh Gia', en: 'The Holy Family' },
    description: {
      vi: 'Từ Na-xa-rét đến Bết-lê-hem, Giê-ru-sa-lem và A-lịch-sơn.',
      en: 'From Nazareth to Bethlehem, Jerusalem and Alexandria.',
    },
    stopSlugs: ['nazareth', 'bethlehem', 'jerusalem', 'alexandria'],
    referenceIds: [
      'ref-nazareth-annunciation',
      'ref-bethlehem-nativity',
      'ref-jerusalem-presentation',
      'ref-alexandria-flight',
    ],
  },
];
