import type { Book } from '../schema';

/**
 * The fixed Catholic canon (73 books) in NABRE-style order.
 *
 * The Letter of Jeremiah is carried inside Baruch, Susanna and Bel inside
 * Daniel, and the Greek additions inside Esther, so they are not separate
 * books. Only the seven deuterocanonical books are flagged.
 *
 * Names are standard Vietnamese Catholic and English spellings. The list is
 * editorial seed data, not imported from an edition.
 */
export const BOOKS: Book[] = [
  {
    id: 'genesis', name: { vi: 'Sáng Thế', en: 'Genesis' }, order: 1, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'exodus', name: { vi: 'Xuất Hành', en: 'Exodus' }, order: 2, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'leviticus', name: { vi: 'Lê-vi', en: 'Leviticus' }, order: 3, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'numbers', name: { vi: 'Dân Số', en: 'Numbers' }, order: 4, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'deuteronomy', name: { vi: 'Đệ Nhị Luật', en: 'Deuteronomy' }, order: 5, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'joshua', name: { vi: 'Giô-suê', en: 'Joshua' }, order: 6, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'judges', name: { vi: 'Thẩm Phán', en: 'Judges' }, order: 7, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'ruth', name: { vi: 'Rút', en: 'Ruth' }, order: 8, testament: 'old', deuterocanonical: false, 
  },
  {
    id: '1-samuel', name: { vi: '1 Sa-mu-en', en: '1 Samuel' }, order: 9, testament: 'old', deuterocanonical: false, 
  },
  {
    id: '2-samuel', name: { vi: '2 Sa-mu-en', en: '2 Samuel' }, order: 10, testament: 'old', deuterocanonical: false, 
  },
  {
    id: '1-kings', name: { vi: '1 Các Vua', en: '1 Kings' }, order: 11, testament: 'old', deuterocanonical: false, 
  },
  {
    id: '2-kings', name: { vi: '2 Các Vua', en: '2 Kings' }, order: 12, testament: 'old', deuterocanonical: false, 
  },
  {
    id: '1-chronicles', name: { vi: '1 Sử Ký', en: '1 Chronicles' }, order: 13, testament: 'old', deuterocanonical: false, 
  },
  {
    id: '2-chronicles', name: { vi: '2 Sử Ký', en: '2 Chronicles' }, order: 14, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'ezra', name: { vi: 'Ét-ra', en: 'Ezra' }, order: 15, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'nehemiah', name: { vi: 'Nơ-hê-mi-a', en: 'Nehemiah' }, order: 16, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'tobit', name: { vi: 'Tô-bi-a', en: 'Tobit' }, order: 17, testament: 'old', deuterocanonical: true, 
  },
  {
    id: 'judith', name: { vi: 'Giu-đi-tha', en: 'Judith' }, order: 18, testament: 'old', deuterocanonical: true, 
  },
  {
    id: 'esther', name: { vi: 'Ét-te', en: 'Esther' }, order: 19, testament: 'old', deuterocanonical: false, 
  },
  {
    id: '1-maccabees', name: { vi: '1 Ma-ca-bê', en: '1 Maccabees' }, order: 20, testament: 'old', deuterocanonical: true, 
  },
  {
    id: '2-maccabees', name: { vi: '2 Ma-ca-bê', en: '2 Maccabees' }, order: 21, testament: 'old', deuterocanonical: true, 
  },
  {
    id: 'job', name: { vi: 'Gióp', en: 'Job' }, order: 22, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'psalms', name: { vi: 'Thánh Vịnh', en: 'Psalms' }, order: 23, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'proverbs', name: { vi: 'Châm Ngôn', en: 'Proverbs' }, order: 24, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'ecclesiastes', name: { vi: 'Giảng Viên', en: 'Ecclesiastes' }, order: 25, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'song-of-songs', name: { vi: 'Diễm Ca', en: 'Song of Songs' }, order: 26, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'wisdom', name: { vi: 'Khôn Ngoan', en: 'Wisdom' }, order: 27, testament: 'old', deuterocanonical: true, 
  },
  {
    id: 'sirach', name: { vi: 'Huấn Ca', en: 'Sirach' }, order: 28, testament: 'old', deuterocanonical: true, 
  },
  {
    id: 'isaiah', name: { vi: 'I-sai-a', en: 'Isaiah' }, order: 29, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'jeremiah', name: { vi: 'Giê-rê-mi-a', en: 'Jeremiah' }, order: 30, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'lamentations', name: { vi: 'Ai Ca', en: 'Lamentations' }, order: 31, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'baruch', name: { vi: 'Ba-rúc', en: 'Baruch' }, order: 32, testament: 'old', deuterocanonical: true, 
  },
  {
    id: 'ezekiel', name: { vi: 'Ê-dê-ki-en', en: 'Ezekiel' }, order: 33, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'daniel', name: { vi: 'Đa-ni-en', en: 'Daniel' }, order: 34, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'hosea', name: { vi: 'Hô-sê', en: 'Hosea' }, order: 35, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'joel', name: { vi: 'Giô-en', en: 'Joel' }, order: 36, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'amos', name: { vi: 'A-mốt', en: 'Amos' }, order: 37, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'obadiah', name: { vi: 'Áp-đi-a', en: 'Obadiah' }, order: 38, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'jonah', name: { vi: 'Giô-na', en: 'Jonah' }, order: 39, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'micah', name: { vi: 'Mi-kha', en: 'Micah' }, order: 40, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'nahum', name: { vi: 'Na-hum', en: 'Nahum' }, order: 41, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'habakkuk', name: { vi: 'Kha-ba-cúc', en: 'Habakkuk' }, order: 42, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'zephaniah', name: { vi: 'Xô-phô-ni-a', en: 'Zephaniah' }, order: 43, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'haggai', name: { vi: 'Khác-gai', en: 'Haggai' }, order: 44, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'zechariah', name: { vi: 'Da-ca-ri-a', en: 'Zechariah' }, order: 45, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'malachi', name: { vi: 'Ma-la-khi', en: 'Malachi' }, order: 46, testament: 'old', deuterocanonical: false, 
  },
  {
    id: 'matthew', name: { vi: 'Mát-thêu', en: 'Matthew' }, order: 47, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'mark', name: { vi: 'Mác-cô', en: 'Mark' }, order: 48, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'luke', name: { vi: 'Lu-ca', en: 'Luke' }, order: 49, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'john', name: { vi: 'Gio-an', en: 'John' }, order: 50, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'acts', name: { vi: 'Công Vụ Tông Đồ', en: 'Acts' }, order: 51, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'romans', name: { vi: 'Rô-ma', en: 'Romans' }, order: 52, testament: 'new', deuterocanonical: false, 
  },
  {
    id: '1-corinthians', name: { vi: '1 Cô-rinh-tô', en: '1 Corinthians' }, order: 53, testament: 'new', deuterocanonical: false, 
  },
  {
    id: '2-corinthians', name: { vi: '2 Cô-rinh-tô', en: '2 Corinthians' }, order: 54, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'galatians', name: { vi: 'Ga-lát', en: 'Galatians' }, order: 55, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'ephesians', name: { vi: 'Ê-phê-sô', en: 'Ephesians' }, order: 56, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'philippians', name: { vi: 'Phi-líp', en: 'Philippians' }, order: 57, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'colossians', name: { vi: 'Cô-lô-se', en: 'Colossians' }, order: 58, testament: 'new', deuterocanonical: false, 
  },
  {
    id: '1-thessalonians', name: { vi: '1 Tê-sa-lô-ni-ca', en: '1 Thessalonians' }, order: 59, testament: 'new', deuterocanonical: false, 
  },
  {
    id: '2-thessalonians', name: { vi: '2 Tê-sa-lô-ni-ca', en: '2 Thessalonians' }, order: 60, testament: 'new', deuterocanonical: false, 
  },
  {
    id: '1-timothy', name: { vi: '1 Ti-mô-thê', en: '1 Timothy' }, order: 61, testament: 'new', deuterocanonical: false, 
  },
  {
    id: '2-timothy', name: { vi: '2 Ti-mô-thê', en: '2 Timothy' }, order: 62, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'titus', name: { vi: 'Ti-tô', en: 'Titus' }, order: 63, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'philemon', name: { vi: 'Phi-lê-môn', en: 'Philemon' }, order: 64, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'hebrews', name: { vi: 'Híp-ri', en: 'Hebrews' }, order: 65, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'james', name: { vi: 'Gia-cô-bê', en: 'James' }, order: 66, testament: 'new', deuterocanonical: false, 
  },
  {
    id: '1-peter', name: { vi: '1 Phê-rô', en: '1 Peter' }, order: 67, testament: 'new', deuterocanonical: false, 
  },
  {
    id: '2-peter', name: { vi: '2 Phê-rô', en: '2 Peter' }, order: 68, testament: 'new', deuterocanonical: false, 
  },
  {
    id: '1-john', name: { vi: '1 Gio-an', en: '1 John' }, order: 69, testament: 'new', deuterocanonical: false, 
  },
  {
    id: '2-john', name: { vi: '2 Gio-an', en: '2 John' }, order: 70, testament: 'new', deuterocanonical: false, 
  },
  {
    id: '3-john', name: { vi: '3 Gio-an', en: '3 John' }, order: 71, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'jude', name: { vi: 'Giu-đa', en: 'Jude' }, order: 72, testament: 'new', deuterocanonical: false, 
  },
  {
    id: 'revelation', name: { vi: 'Khải Huyền', en: 'Revelation' }, order: 73, testament: 'new', deuterocanonical: false, 
  },
];
