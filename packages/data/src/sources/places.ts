import type { PlacesSource } from '../schema';
import { BOOKS } from './books';
import { JOURNEYS } from './journeys';
import { REFERENCES } from './references';
import { TRADITIONS } from './traditions';

/**
 * Illustrative places seed for the Elora map.
 *
 * These points are approximate, hand-picked centroids chosen to place the
 * sites on the Eastern Mediterranean overview. This is NOT a verified
 * gazetteer and carries no provenance beyond this file: replace it with
 * reviewed geographic data before using the values for anything beyond the
 * illustrative map.
 *
 * Coordinates live on Modern Sites; each Place links to one through its
 * primary Identification. Vietnamese names use standard Vietnamese Bible
 * spellings.
 */
export const PLACES_SOURCE: PlacesSource = {
  modernSites: [
    {
      id: 'site-jerusalem',
      coordinates: [35.2137, 31.7683],
    },
    {
      id: 'site-bethlehem',
      coordinates: [35.2024, 31.7054],
    },
    {
      id: 'site-nazareth',
      coordinates: [35.3035, 32.6996],
    },
    {
      id: 'site-jericho',
      coordinates: [35.4444, 31.8667],
    },
    {
      id: 'site-capernaum',
      coordinates: [35.575, 32.8808],
    },
    {
      id: 'site-hebron',
      coordinates: [35.0998, 31.5326],
    },
    {
      id: 'site-beersheba',
      coordinates: [34.7915, 31.2518],
    },
    {
      id: 'site-gaza',
      coordinates: [34.4667, 31.5017],
    },
    {
      id: 'site-ashkelon',
      coordinates: [34.5715, 31.6688],
    },
    {
      id: 'site-jaffa',
      coordinates: [34.752, 32.054],
    },
    {
      id: 'site-caesarea',
      coordinates: [34.8917, 32.5],
    },
    {
      id: 'site-samaria',
      coordinates: [35.1907, 32.2764],
    },
    {
      id: 'site-shechem',
      coordinates: [35.281, 32.221],
    },
    {
      id: 'site-bethel',
      coordinates: [35.238, 31.927],
    },
    {
      id: 'site-dan',
      coordinates: [35.652, 33.248],
    },
    {
      id: 'site-hazor',
      coordinates: [35.5667, 33.0167],
    },
    {
      id: 'site-megiddo',
      coordinates: [35.1844, 32.5853],
    },
    {
      id: 'site-jezreel',
      coordinates: [35.329, 32.557],
    },
    {
      id: 'site-jerash',
      coordinates: [35.891, 32.274],
    },
    {
      id: 'site-amman',
      coordinates: [35.9106, 31.9539],
    },
    {
      id: 'site-petra',
      coordinates: [35.4444, 30.3285],
    },
    {
      id: 'site-damascus',
      coordinates: [36.2913, 33.5102],
    },
    {
      id: 'site-antioch',
      coordinates: [36.1606, 36.2022],
    },
    {
      id: 'site-ephesus',
      coordinates: [27.3417, 37.9397],
    },
    {
      id: 'site-philippi',
      coordinates: [24.2867, 41.0136],
    },
    {
      id: 'site-thessalonica',
      coordinates: [22.9449, 40.6366],
    },
    {
      id: 'site-athens',
      coordinates: [23.7275, 37.9838],
    },
    {
      id: 'site-corinth',
      coordinates: [22.879, 37.906],
    },
    {
      id: 'site-rome',
      coordinates: [12.4964, 41.9028],
    },
    {
      id: 'site-alexandria',
      coordinates: [29.9187, 31.2001],
    },
    {
      id: 'site-libnah',
      coordinates: [34.87, 31.58],
    },
    {
      id: 'site-libnah-alt',
      coordinates: [34.92, 31.62],
    },
    {
      id: 'site-modein',
      coordinates: [35.0, 31.89],
    },
    {
      id: 'site-bethulia',
      coordinates: [35.28, 32.48],
    },
    {
      id: 'site-sinai',
      coordinates: [33.95, 28.54],
    },
    {
      id: 'site-nineveh',
      coordinates: [43.15, 36.36],
    },
    {
      id: 'site-babylon',
      coordinates: [44.42, 32.54],
    },
    {
      id: 'site-susa',
      coordinates: [48.25, 32.19],
    },
    {
      id: 'site-emmaus',
      coordinates: [34.99, 31.84],
    },
    {
      id: 'site-bethany',
      coordinates: [35.26, 31.77],
    },
    {
      id: 'site-cana',
      coordinates: [35.34, 32.75],
    },
    {
      id: 'site-magdala',
      coordinates: [35.51, 32.83],
    },
    {
      id: 'site-caesarea-philippi',
      coordinates: [35.69, 33.25],
    },
    {
      id: 'site-tyre',
      coordinates: [35.2, 33.27],
    },
    {
      id: 'site-sidon',
      coordinates: [35.37, 33.56],
    },
    {
      id: 'site-sychar',
      coordinates: [35.29, 32.21],
    },
    {
      id: 'site-sepphoris',
      coordinates: [35.27, 32.75],
    },
    {
      id: 'site-rameses',
      coordinates: [31.83, 30.8],
    },
  ],
  places: [
    {
      slug: 'jerusalem',
      name: { vi: 'Giê-ru-sa-lem', en: 'Jerusalem' },
      category: 'city',
      tier: 1,
      identifications: [
        {
          id: 'identification-jerusalem',
          modernSiteId: 'site-jerusalem',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'bethlehem',
      name: { vi: 'Bết-lê-hem', en: 'Bethlehem' },
      category: 'city',
      tier: 1,
      identifications: [
        {
          id: 'identification-bethlehem',
          modernSiteId: 'site-bethlehem',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'nazareth',
      name: { vi: 'Na-xa-rét', en: 'Nazareth' },
      category: 'city',
      tier: 1,
      identifications: [
        {
          id: 'identification-nazareth',
          modernSiteId: 'site-nazareth',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'jericho',
      name: { vi: 'Giê-ri-cô', en: 'Jericho' },
      category: 'city',
      tier: 1,
      identifications: [
        {
          id: 'identification-jericho',
          modernSiteId: 'site-jericho',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'capernaum',
      name: { vi: 'Ca-bê-na-um', en: 'Capernaum' },
      category: 'city',
      tier: 1,
      identifications: [
        {
          id: 'identification-capernaum',
          modernSiteId: 'site-capernaum',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'hebron',
      name: { vi: 'Hếp-rôn', en: 'Hebron' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-hebron',
          modernSiteId: 'site-hebron',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'beersheba',
      name: { vi: 'Bê-e-sê-ba', en: 'Beersheba' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-beersheba',
          modernSiteId: 'site-beersheba',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'gaza',
      name: { vi: 'Ga-xa', en: 'Gaza' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-gaza',
          modernSiteId: 'site-gaza',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'ashkelon',
      name: { vi: 'Át-kê-lôn', en: 'Ashkelon' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-ashkelon',
          modernSiteId: 'site-ashkelon',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'jaffa',
      name: { vi: 'Gia-phô', en: 'Jaffa' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-jaffa',
          modernSiteId: 'site-jaffa',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'caesarea',
      name: { vi: 'Sê-sa-rê', en: 'Caesarea' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-caesarea',
          modernSiteId: 'site-caesarea',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'samaria',
      name: { vi: 'Sa-ma-ri', en: 'Samaria' },
      category: 'region',
      tier: 2,
      identifications: [
        {
          id: 'identification-samaria',
          modernSiteId: 'site-samaria',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'shechem',
      name: { vi: 'Si-chem', en: 'Shechem' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-shechem',
          modernSiteId: 'site-shechem',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'bethel',
      name: { vi: 'Bê-tên', en: 'Bethel' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-bethel',
          modernSiteId: 'site-bethel',
          status: 'identified',
          confidence: 'uncertain',
          primary: true,
        },
      ],
    },
    {
      slug: 'dan',
      name: { vi: 'Đan', en: 'Dan' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-dan',
          modernSiteId: 'site-dan',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'hazor',
      name: { vi: 'Hát-so', en: 'Hazor' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-hazor',
          modernSiteId: 'site-hazor',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'megiddo',
      name: { vi: 'Mê-ghi-đô', en: 'Megiddo' },
      category: 'landmark',
      tier: 2,
      identifications: [
        {
          id: 'identification-megiddo',
          modernSiteId: 'site-megiddo',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'jezreel',
      name: { vi: 'Gít-rê-ên', en: 'Jezreel' },
      category: 'region',
      tier: 3,
      identifications: [
        {
          id: 'identification-jezreel',
          modernSiteId: 'site-jezreel',
          status: 'identified',
          confidence: 'medium',
          primary: true,
        },
      ],
    },
    {
      slug: 'jerash',
      name: { vi: 'Giê-ra-sa', en: 'Jerash' },
      category: 'landmark',
      tier: 3,
      identifications: [
        {
          id: 'identification-jerash',
          modernSiteId: 'site-jerash',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'amman',
      name: { vi: 'Am-man', en: 'Amman' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-amman',
          modernSiteId: 'site-amman',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'petra',
      name: { vi: 'Pê-tra', en: 'Petra' },
      category: 'landmark',
      tier: 3,
      identifications: [
        {
          id: 'identification-petra',
          modernSiteId: 'site-petra',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'damascus',
      name: { vi: 'Đa-mách', en: 'Damascus' },
      category: 'city',
      tier: 1,
      identifications: [
        {
          id: 'identification-damascus',
          modernSiteId: 'site-damascus',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'antioch',
      name: { vi: 'An-ti-ốt', en: 'Antioch' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-antioch',
          modernSiteId: 'site-antioch',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'ephesus',
      name: { vi: 'Ê-phê-sô', en: 'Ephesus' },
      category: 'city',
      tier: 1,
      identifications: [
        {
          id: 'identification-ephesus',
          modernSiteId: 'site-ephesus',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'philippi',
      name: { vi: 'Phi-líp', en: 'Philippi' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-philippi',
          modernSiteId: 'site-philippi',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'thessalonica',
      name: { vi: 'Tê-sa-lô-ni-ca', en: 'Thessalonica' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-thessalonica',
          modernSiteId: 'site-thessalonica',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'athens',
      name: { vi: 'A-thên', en: 'Athens' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-athens',
          modernSiteId: 'site-athens',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'corinth',
      name: { vi: 'Cô-rinh-tô', en: 'Corinth' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-corinth',
          modernSiteId: 'site-corinth',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'rome',
      name: { vi: 'Rô-ma', en: 'Rome' },
      category: 'city',
      tier: 1,
      identifications: [
        {
          id: 'identification-rome',
          modernSiteId: 'site-rome',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'alexandria',
      name: { vi: 'A-lịch-sơn', en: 'Alexandria' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-alexandria',
          modernSiteId: 'site-alexandria',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'libnah',
      name: { vi: 'Líp-na', en: 'Libnah' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-libnah',
          modernSiteId: 'site-libnah',
          status: 'proposed',
          confidence: 'medium',
          primary: true,
        },
        {
          id: 'identification-libnah-alt',
          modernSiteId: 'site-libnah-alt',
          status: 'proposed',
          confidence: 'low',
        },
      ],
    },
    {
      slug: 'eden',
      name: { vi: 'Ê-đen', en: 'Eden' },
      category: 'region',
      tier: 3,
      identifications: [],
    },
    {
      slug: 'modein',
      name: { vi: 'Mô-đin', en: 'Modein' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-modein',
          modernSiteId: 'site-modein',
          status: 'proposed',
          confidence: 'low',
          primary: true,
        },
      ],
    },
    {
      slug: 'bethulia',
      name: { vi: 'Bê-thu-li-a', en: 'Bethulia' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-bethulia',
          modernSiteId: 'site-bethulia',
          status: 'proposed',
          confidence: 'uncertain',
          primary: true,
        },
      ],
    },
    {
      slug: 'jordan-river',
      name: { vi: 'Sông Gio-đan', en: 'Jordan River' },
      category: 'waterway',
      tier: 2,
      geometry: {
        type: 'LineString',
        coordinates: [
          [35.57, 33.25],
          [35.56, 32.9],
          [35.55, 32.6],
          [35.52, 32.2],
          [35.47, 31.87],
          [35.44, 31.7],
        ],
      },
      identifications: [],
    },
    {
      slug: 'sinai',
      name: { vi: 'Xi-nai', en: 'Sinai' },
      category: 'landmark',
      tier: 1,
      identifications: [
        {
          id: 'identification-sinai',
          modernSiteId: 'site-sinai',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'nineveh',
      name: { vi: 'Ni-ni-vê', en: 'Nineveh' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-nineveh',
          modernSiteId: 'site-nineveh',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'babylon',
      name: { vi: 'Ba-by-lôn', en: 'Babylon' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-babylon',
          modernSiteId: 'site-babylon',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'susa',
      name: { vi: 'Su-sơ', en: 'Susa' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-susa',
          modernSiteId: 'site-susa',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'emmaus',
      name: { vi: 'Em-ma-út', en: 'Emmaus' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-emmaus',
          modernSiteId: 'site-emmaus',
          status: 'proposed',
          confidence: 'medium',
          primary: true,
        },
      ],
    },
    {
      slug: 'bethany',
      name: { vi: 'Bê-ta-ni-a', en: 'Bethany' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-bethany',
          modernSiteId: 'site-bethany',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'cana',
      name: { vi: 'Ca-na', en: 'Cana' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-cana',
          modernSiteId: 'site-cana',
          status: 'proposed',
          confidence: 'medium',
          primary: true,
        },
      ],
    },
    {
      slug: 'magdala',
      name: { vi: 'Ma-đa-la', en: 'Magdala' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-magdala',
          modernSiteId: 'site-magdala',
          status: 'identified',
          confidence: 'medium',
          primary: true,
        },
      ],
    },
    {
      slug: 'caesarea-philippi',
      name: { vi: 'Sê-sa-rê Phi-líp', en: 'Caesarea Philippi' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-caesarea-philippi',
          modernSiteId: 'site-caesarea-philippi',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'tyre',
      name: { vi: 'Tia', en: 'Tyre' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-tyre',
          modernSiteId: 'site-tyre',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'sidon',
      name: { vi: 'Si-đôn', en: 'Sidon' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-sidon',
          modernSiteId: 'site-sidon',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'sychar',
      name: { vi: 'Si-kha', en: 'Sychar' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-sychar',
          modernSiteId: 'site-sychar',
          status: 'identified',
          confidence: 'medium',
          primary: true,
        },
      ],
    },
    {
      slug: 'sepphoris',
      name: { vi: 'Xép-phô-ris', en: 'Sepphoris' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-sepphoris',
          modernSiteId: 'site-sepphoris',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'rameses',
      name: { vi: 'Ram-se', en: 'Rameses' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-rameses',
          modernSiteId: 'site-rameses',
          status: 'proposed',
          confidence: 'medium',
          primary: true,
        },
      ],
    },
  ],
  books: BOOKS,
  references: REFERENCES,
  journeys: JOURNEYS,
  traditions: TRADITIONS,
};
