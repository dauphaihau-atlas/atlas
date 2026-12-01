import type { PlaceRecord } from '../schema';

/**
 * Illustrative places seed for the Elora map.
 *
 * These points are approximate, hand-picked centroids chosen to place the
 * sites on the Eastern Mediterranean overview. This is NOT a verified
 * gazetteer and carries no provenance beyond this file: replace it with
 * reviewed geographic data before using the values for anything beyond the
 * illustrative map.
 *
 * Vietnamese names use standard Vietnamese Bible spellings.
 */
export const PLACES_SOURCE: readonly PlaceRecord[] = [
  {
    slug: 'jerusalem',
    name: { vi: 'Giê-ru-sa-lem', en: 'Jerusalem' },
    category: 'city',
    confidence: 'high',
    coordinates: [35.2137, 31.7683],
  },
  {
    slug: 'bethlehem',
    name: { vi: 'Bết-lê-hem', en: 'Bethlehem' },
    category: 'city',
    confidence: 'high',
    coordinates: [35.2024, 31.7054],
  },
  {
    slug: 'nazareth',
    name: { vi: 'Na-xa-rét', en: 'Nazareth' },
    category: 'city',
    confidence: 'high',
    coordinates: [35.3035, 32.6996],
  },
  {
    slug: 'jericho',
    name: { vi: 'Giê-ri-cô', en: 'Jericho' },
    category: 'city',
    confidence: 'high',
    coordinates: [35.4444, 31.8667],
  },
  {
    slug: 'capernaum',
    name: { vi: 'Ca-bê-na-um', en: 'Capernaum' },
    category: 'city',
    confidence: 'high',
    coordinates: [35.575, 32.8808],
  },
  {
    slug: 'hebron',
    name: { vi: 'Hếp-rôn', en: 'Hebron' },
    category: 'city',
    confidence: 'high',
    coordinates: [35.0998, 31.5326],
  },
  {
    slug: 'beersheba',
    name: { vi: 'Bê-e-sê-ba', en: 'Beersheba' },
    category: 'city',
    confidence: 'high',
    coordinates: [34.7915, 31.2518],
  },
  {
    slug: 'gaza',
    name: { vi: 'Ga-xa', en: 'Gaza' },
    category: 'city',
    confidence: 'high',
    coordinates: [34.4667, 31.5017],
  },
  {
    slug: 'ashkelon',
    name: { vi: 'Át-kê-lôn', en: 'Ashkelon' },
    category: 'city',
    confidence: 'high',
    coordinates: [34.5715, 31.6688],
  },
  {
    slug: 'jaffa',
    name: { vi: 'Gia-phô', en: 'Jaffa' },
    category: 'city',
    confidence: 'high',
    coordinates: [34.752, 32.054],
  },
  {
    slug: 'caesarea',
    name: { vi: 'Sê-sa-rê', en: 'Caesarea' },
    category: 'city',
    confidence: 'high',
    coordinates: [34.8917, 32.5],
  },
  {
    slug: 'samaria',
    name: { vi: 'Sa-ma-ri', en: 'Samaria' },
    category: 'region',
    confidence: 'high',
    coordinates: [35.1907, 32.2764],
  },
  {
    slug: 'shechem',
    name: { vi: 'Si-chem', en: 'Shechem' },
    category: 'city',
    confidence: 'high',
    coordinates: [35.281, 32.221],
  },
  {
    slug: 'bethel',
    name: { vi: 'Bê-tên', en: 'Bethel' },
    category: 'city',
    confidence: 'uncertain',
    coordinates: [35.238, 31.927],
  },
  {
    slug: 'dan',
    name: { vi: 'Đan', en: 'Dan' },
    category: 'city',
    confidence: 'high',
    coordinates: [35.652, 33.248],
  },
  {
    slug: 'hazor',
    name: { vi: 'Hát-so', en: 'Hazor' },
    category: 'city',
    confidence: 'high',
    coordinates: [35.5667, 33.0167],
  },
  {
    slug: 'megiddo',
    name: { vi: 'Mê-ghi-đô', en: 'Megiddo' },
    category: 'landmark',
    confidence: 'high',
    coordinates: [35.1844, 32.5853],
  },
  {
    slug: 'jezreel',
    name: { vi: 'Gít-rê-ên', en: 'Jezreel' },
    category: 'region',
    confidence: 'medium',
    coordinates: [35.329, 32.557],
  },
  {
    slug: 'jerash',
    name: { vi: 'Giê-ra-sa', en: 'Jerash' },
    category: 'landmark',
    confidence: 'high',
    coordinates: [35.891, 32.274],
  },
  {
    slug: 'amman',
    name: { vi: 'Am-man', en: 'Amman' },
    category: 'city',
    confidence: 'high',
    coordinates: [35.9106, 31.9539],
  },
  {
    slug: 'petra',
    name: { vi: 'Pê-tra', en: 'Petra' },
    category: 'landmark',
    confidence: 'high',
    coordinates: [35.4444, 30.3285],
  },
  {
    slug: 'damascus',
    name: { vi: 'Đa-mách', en: 'Damascus' },
    category: 'city',
    confidence: 'high',
    coordinates: [36.2913, 33.5102],
  },
  {
    slug: 'antioch',
    name: { vi: 'An-ti-ốt', en: 'Antioch' },
    category: 'city',
    confidence: 'high',
    coordinates: [36.1606, 36.2022],
  },
  {
    slug: 'ephesus',
    name: { vi: 'Ê-phê-sô', en: 'Ephesus' },
    category: 'city',
    confidence: 'high',
    coordinates: [27.3417, 37.9397],
  },
  {
    slug: 'philippi',
    name: { vi: 'Phi-líp', en: 'Philippi' },
    category: 'city',
    confidence: 'high',
    coordinates: [24.2867, 41.0136],
  },
  {
    slug: 'thessalonica',
    name: { vi: 'Tê-sa-lô-ni-ca', en: 'Thessalonica' },
    category: 'city',
    confidence: 'high',
    coordinates: [22.9449, 40.6366],
  },
  {
    slug: 'athens',
    name: { vi: 'A-thên', en: 'Athens' },
    category: 'city',
    confidence: 'high',
    coordinates: [23.7275, 37.9838],
  },
  {
    slug: 'corinth',
    name: { vi: 'Cô-rinh-tô', en: 'Corinth' },
    category: 'city',
    confidence: 'high',
    coordinates: [22.879, 37.906],
  },
  {
    slug: 'rome',
    name: { vi: 'Rô-ma', en: 'Rome' },
    category: 'city',
    confidence: 'high',
    coordinates: [12.4964, 41.9028],
  },
  {
    slug: 'alexandria',
    name: { vi: 'A-lịch-sơn', en: 'Alexandria' },
    category: 'city',
    confidence: 'high',
    coordinates: [29.9187, 31.2001],
  },
];
