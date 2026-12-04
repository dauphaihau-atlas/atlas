import type { JourneyEra } from '../schema';

/**
 * Editorial eras grouping journeys for display. The order is the historical
 * narrative order, not a claim about dating any individual journey.
 */
export const JOURNEY_ERAS: JourneyEra[] = [
  {
    id: 'genesis-exodus',
    name: { vi: 'Sáng Thế & Xuất Hành', en: 'Genesis & Exodus' },
    order: 1,
  },
  {
    id: 'conquest-judges',
    name: { vi: 'Chinh Phục & Thủ Lãnh', en: 'Conquest & Judges' },
    order: 2,
  },
  {
    id: 'monarchy-prophets',
    name: { vi: 'Vương Quyền & Ngôn Sứ', en: 'Monarchy & Prophets' },
    order: 3,
  },
  {
    id: 'exile-second-temple',
    name: { vi: 'Lưu Đày & Đền Thờ Thứ Hai', en: 'Exile & Second Temple' },
    order: 4,
  },
  {
    id: 'jesus-ministry',
    name: { vi: 'Cuộc Đời & Sứ Vụ Đức Giê-su', en: 'Jesus\' Life & Ministry' },
    order: 5,
  },
  {
    id: 'apostles-early-church',
    name: { vi: 'Các Tông Đồ & Giáo Hội Sơ Khai', en: 'Apostles & Early Church' },
    order: 6,
  },
];
