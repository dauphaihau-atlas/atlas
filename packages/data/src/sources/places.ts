import type { PlacesSource } from '../schema';
import { BOOKS } from './books';
import { JOURNEY_ERAS } from './eras';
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
      name: { vi: 'Giê-ru-sa-lem', en: 'Jerusalem' },
      coordinates: [35.2137, 31.7683],
    },
    {
      id: 'site-bethlehem',
      name: { vi: 'Bết-lê-hem', en: 'Bethlehem' },
      coordinates: [35.2024, 31.7054],
    },
    {
      id: 'site-nazareth',
      name: { vi: 'Na-xa-rét', en: 'Nazareth' },
      coordinates: [35.3035, 32.6996],
    },
    {
      id: 'site-jericho',
      name: { vi: 'Tell es-Sultan', en: 'Tell es-Sultan' },
      coordinates: [35.4444, 31.8667],
    },
    {
      id: 'site-capernaum',
      name: { vi: 'Ca-bê-na-um', en: 'Capernaum' },
      coordinates: [35.575, 32.8808],
    },
    {
      id: 'site-hebron',
      name: { vi: 'Hếp-rôn', en: 'Hebron' },
      coordinates: [35.0998, 31.5326],
    },
    {
      id: 'site-beersheba',
      name: { vi: 'Bê-e-sê-ba', en: 'Beersheba' },
      coordinates: [34.7915, 31.2518],
    },
    {
      id: 'site-gaza',
      name: { vi: 'Ga-xa', en: 'Gaza' },
      coordinates: [34.4667, 31.5017],
    },
    {
      id: 'site-ashkelon',
      name: { vi: 'Át-kê-lôn', en: 'Ashkelon' },
      coordinates: [34.5715, 31.6688],
    },
    {
      id: 'site-jaffa',
      name: { vi: 'Gia-phô', en: 'Jaffa' },
      coordinates: [34.752, 32.054],
    },
    {
      id: 'site-caesarea',
      name: { vi: 'Sê-sa-rê', en: 'Caesarea Maritima' },
      coordinates: [34.8917, 32.5],
    },
    {
      id: 'site-samaria',
      name: { vi: 'Sa-ma-ri', en: 'Samaria (Sebastia)' },
      coordinates: [35.1907, 32.2764],
    },
    {
      id: 'site-shechem',
      name: { vi: 'Si-khem', en: 'Shechem (Tell Balata)' },
      coordinates: [35.281, 32.221],
    },
    {
      id: 'site-bethel',
      name: { vi: 'Bê-tên', en: 'Bethel (Beitin)' },
      coordinates: [35.238, 31.927],
    },
    {
      id: 'site-dan',
      name: { vi: 'Đan', en: 'Tel Dan' },
      coordinates: [35.652, 33.248],
    },
    {
      id: 'site-hazor',
      name: { vi: 'Hát-so', en: 'Tel Hazor' },
      coordinates: [35.5667, 33.0167],
    },
    {
      id: 'site-megiddo',
      name: { vi: 'Mê-ghi-đô', en: 'Tel Megiddo' },
      coordinates: [35.1844, 32.5853],
    },
    {
      id: 'site-jezreel',
      name: { vi: 'Gít-rê-ên', en: 'Tel Jezreel' },
      coordinates: [35.329, 32.557],
    },
    {
      id: 'site-jerash',
      name: { vi: 'Giê-ra-sa', en: 'Jerash (Gerasa)' },
      coordinates: [35.891, 32.274],
    },
    {
      id: 'site-amman',
      name: { vi: 'Am-man', en: 'Amman (Philadelphia)' },
      coordinates: [35.9106, 31.9539],
    },
    {
      id: 'site-petra',
      name: { vi: 'Pê-tra', en: 'Petra' },
      coordinates: [35.4444, 30.3285],
    },
    {
      id: 'site-damascus',
      name: { vi: 'Đa-mách', en: 'Damascus' },
      coordinates: [36.2913, 33.5102],
    },
    {
      id: 'site-antioch',
      name: { vi: 'An-ti-ốt', en: 'Antakya (Antioch)' },
      coordinates: [36.1606, 36.2022],
    },
    {
      id: 'site-daphne',
      name: { vi: 'Đa-phê (Harbiye)', en: 'Daphne (Harbiye)' },
      coordinates: [36.1114, 36.1343],
    },
    {
      id: 'site-seleucia-pieria',
      name: { vi: 'Xê-lơ-xi-a Pi-ê-ri-a (Samandağ)', en: 'Seleucia Pieria (Samandağ)' },
      coordinates: [35.93, 36.08],
    },
    {
      id: 'site-cyrrhus',
      name: { vi: 'Xy-rút (Nebi Huri)', en: 'Cyrrhus (Nebi Huri)' },
      coordinates: [36.956, 36.736],
    },
    {
      id: 'site-alexandretta',
      name: { vi: 'A-lịch-sơn-đrét-ta (I-xken-đơ-run)', en: 'Alexandretta (İskenderun)' },
      coordinates: [36.1726, 36.5871],
    },
    {
      id: 'site-latakia',
      name: { vi: 'Lao-đi-xê (La-ti-ki-a)', en: 'Latakia (Laodicea ad Mare)' },
      coordinates: [35.7915, 35.5317],
    },
    {
      id: 'site-apamea',
      name: { vi: 'A-pa-mê-a (Qalaat al-Madiq)', en: 'Apamea (Qalaat al-Madiq)' },
      coordinates: [36.3989, 35.4147],
    },
    {
      id: 'site-ephesus',
      name: { vi: 'Ê-phê-sô', en: 'Ephesus (Selçuk)' },
      coordinates: [27.3417, 37.9397],
    },
    {
      id: 'site-philippi',
      name: { vi: 'Phi-líp', en: 'Philippi' },
      coordinates: [24.2867, 41.0136],
    },
    {
      id: 'site-thessalonica',
      name: { vi: 'Tê-sa-lô-ni-ca', en: 'Thessaloniki' },
      coordinates: [22.9449, 40.6366],
    },
    {
      id: 'site-athens',
      name: { vi: 'A-thên', en: 'Athens' },
      coordinates: [23.7275, 37.9838],
    },
    {
      id: 'site-corinth',
      name: { vi: 'Cô-rinh-tô', en: 'Corinth' },
      coordinates: [22.879, 37.906],
    },
    {
      id: 'site-rome',
      name: { vi: 'Rô-ma', en: 'Rome' },
      coordinates: [12.4964, 41.9028],
    },
    {
      id: 'site-alexandria',
      name: { vi: 'A-lịch-sơn', en: 'Alexandria' },
      coordinates: [29.9187, 31.2001],
    },
    {
      id: 'site-libnah',
      name: { vi: 'Líp-na', en: 'Libnah' },
      coordinates: [34.87, 31.58],
    },
    {
      id: 'site-libnah-alt',
      name: { vi: 'Líp-na (địa điểm khác)', en: 'Libnah (alternate site)' },
      coordinates: [34.92, 31.62],
    },
    {
      id: 'site-modein',
      name: { vi: 'Mô-đin', en: 'Modi’in' },
      coordinates: [35.0, 31.89],
    },
    {
      id: 'site-bethulia',
      name: { vi: 'Bê-tu-li-a', en: 'Bethulia' },
      coordinates: [35.28, 32.48],
    },
    {
      id: 'site-sinai',
      name: { vi: 'Núi Si-na-i', en: 'Mount Sinai' },
      coordinates: [33.95, 28.54],
    },
    {
      id: 'site-nineveh',
      name: { vi: 'Ni-ni-ve', en: 'Nineveh (Mosul)' },
      coordinates: [43.15, 36.36],
    },
    {
      id: 'site-babylon',
      name: { vi: 'Ba-by-lôn', en: 'Babylon' },
      coordinates: [44.42, 32.54],
    },
    {
      id: 'site-susa',
      name: { vi: 'Su-sơ', en: 'Susa (Shush)' },
      coordinates: [48.25, 32.19],
    },
    {
      id: 'site-emmaus',
      name: { vi: 'Em-ma-út', en: 'Emmaus (Nicopolis)' },
      coordinates: [34.99, 31.84],
    },
    {
      id: 'site-bethany',
      name: { vi: 'Bê-tha-ni', en: 'Bethany (al-Eizariya)' },
      coordinates: [35.26, 31.77],
    },
    {
      id: 'site-cana',
      name: { vi: 'Ca-na', en: 'Cana (Khirbet Qana)' },
      coordinates: [35.34, 32.75],
    },
    {
      id: 'site-magdala',
      name: { vi: 'Ma-ga-đan', en: 'Magdala (Migdal)' },
      coordinates: [35.51, 32.83],
    },
    {
      id: 'site-caesarea-philippi',
      name: { vi: 'Sê-sa-rê Phi-líp', en: 'Caesarea Philippi (Banias)' },
      coordinates: [35.69, 33.25],
    },
    {
      id: 'site-tyre',
      name: { vi: 'Ty-rơ', en: 'Tyre (Sour)' },
      coordinates: [35.2, 33.27],
    },
    {
      id: 'site-sidon',
      name: { vi: 'Si-đôn', en: 'Sidon (Saida)' },
      coordinates: [35.37, 33.56],
    },
    {
      id: 'site-sychar',
      name: { vi: 'Si-kha', en: 'Sychar (Askar)' },
      coordinates: [35.29, 32.21],
    },
    {
      id: 'site-sepphoris',
      name: { vi: 'Sép-phô-rít', en: 'Sepphoris (Zippori)' },
      coordinates: [35.27, 32.75],
    },
    {
      id: 'site-rameses',
      name: { vi: 'Pi-Ra-me-se', en: 'Pi-Ramesses (Qantir)' },
      coordinates: [31.83, 30.8],
    },
    {
      id: 'site-shiloh',
      name: { vi: 'Si-lô (Khirbet Seilun)', en: 'Shiloh (Khirbet Seilun)' },
      coordinates: [35.2897, 32.0555],
    },
    {
      id: 'site-gilgal',
      name: { vi: 'Ghinh-ganh (Khirbet el-Mefjir)', en: 'Gilgal (Khirbet el-Mefjir)' },
      coordinates: [35.4497, 31.8736],
    },
    {
      id: 'site-kiriath-jearim',
      name: {
        vi: 'Ki-ri-át-Giê-a-rim (Deir el-Azar)',
        en: 'Kiriath-jearim (Deir el-Azar)',
      },
      coordinates: [35.1082, 31.7992],
    },
    {
      id: 'site-ramah',
      name: { vi: 'Ra-ma (er-Ram)', en: 'Ramah (er-Ram)' },
      coordinates: [35.2333, 31.8533],
    },
    {
      id: 'site-dothan',
      name: { vi: 'Đô-than (Tell Dothan)', en: 'Dothan (Tell Dothan)' },
      coordinates: [35.2336, 32.4125],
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
      slug: 'daphne',
      name: { vi: 'Đa-phê (Harbiye)', en: 'Daphne' },
      category: 'landmark',
      tier: 3,
      identifications: [
        {
          id: 'identification-daphne',
          modernSiteId: 'site-daphne',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'seleucia-pieria',
      name: { vi: 'Xê-lơ-xi-a Pi-ê-ri-a', en: 'Seleucia Pieria' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-seleucia-pieria',
          modernSiteId: 'site-seleucia-pieria',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'cyrrhus',
      name: { vi: 'Xy-rút', en: 'Cyrrhus' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-cyrrhus',
          modernSiteId: 'site-cyrrhus',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'alexandretta',
      name: { vi: 'A-lịch-sơn-đrét-ta', en: 'Alexandretta' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-alexandretta',
          modernSiteId: 'site-alexandretta',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'latakia',
      name: { vi: 'Lao-đi-xê (La-ti-ki-a)', en: 'Latakia' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-latakia',
          modernSiteId: 'site-latakia',
          status: 'identified',
          confidence: 'high',
          primary: true,
        },
      ],
    },
    {
      slug: 'apamea',
      name: { vi: 'A-pa-mê-a', en: 'Apamea' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-apamea',
          modernSiteId: 'site-apamea',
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
    {
      slug: 'shiloh',
      name: { vi: 'Si-lô', en: 'Shiloh' },
      category: 'city',
      tier: 2,
      identifications: [
        {
          id: 'identification-shiloh',
          modernSiteId: 'site-shiloh',
          status: 'identified',
          confidence: 'medium',
          primary: true,
        },
      ],
    },
    {
      slug: 'gilgal',
      name: { vi: 'Ghinh-ganh', en: 'Gilgal' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-gilgal',
          modernSiteId: 'site-gilgal',
          status: 'proposed',
          confidence: 'low',
          primary: true,
        },
      ],
    },
    {
      slug: 'kiriath-jearim',
      name: { vi: 'Ki-ri-át-Giê-a-rim', en: 'Kiriath-jearim' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-kiriath-jearim',
          modernSiteId: 'site-kiriath-jearim',
          status: 'proposed',
          confidence: 'medium',
          primary: true,
        },
      ],
    },
    {
      slug: 'ramah',
      name: { vi: 'Ra-ma', en: 'Ramah' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-ramah',
          modernSiteId: 'site-ramah',
          status: 'proposed',
          confidence: 'low',
          primary: true,
        },
      ],
    },
    {
      slug: 'dothan',
      name: { vi: 'Đô-than', en: 'Dothan' },
      category: 'city',
      tier: 3,
      identifications: [
        {
          id: 'identification-dothan',
          modernSiteId: 'site-dothan',
          status: 'identified',
          confidence: 'medium',
          primary: true,
        },
      ],
    },
  ],
  books: BOOKS,
  references: REFERENCES,
  journeyEras: JOURNEY_ERAS,
  journeys: JOURNEYS,
  traditions: TRADITIONS,
};
