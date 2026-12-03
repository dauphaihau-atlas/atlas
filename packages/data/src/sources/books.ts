import type { Book } from '../schema';

/**
 * The fixed Catholic canon (73 books) in NABRE-style order.
 *
 * The Letter of Jeremiah is carried inside Baruch, Susanna and Bel inside
 * Daniel, and the Greek additions inside Esther, so they are not separate
 * books. Only the seven deuterocanonical books are flagged.
 *
 * Names are standard Vietnamese Catholic and English spellings. The list is
 * editorial seed data, not imported from an edition. English abbreviations
 * follow the USCCB Style Guide (2nd ed.) and the NABRE convention for
 * Revelation; Vietnamese abbreviations follow the standard Catholic list
 * published by Augustinô and Nhà Sách Công Giáo Việt Nam. See SOURCES.md.
 */
export const BOOKS: Book[] = [
  {
    id: 'genesis', name: { vi: 'Sáng Thế', en: 'Genesis' }, abbreviation: { vi: 'St', en: 'Gn' }, order: 1, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'exodus', name: { vi: 'Xuất Hành', en: 'Exodus' }, abbreviation: { vi: 'Xh', en: 'Ex' }, order: 2, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'leviticus', name: { vi: 'Lê-vi', en: 'Leviticus' }, abbreviation: { vi: 'Lv', en: 'Lv' }, order: 3, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'numbers', name: { vi: 'Dân Số', en: 'Numbers' }, abbreviation: { vi: 'Ds', en: 'Nm' }, order: 4, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'deuteronomy', name: { vi: 'Đệ Nhị Luật', en: 'Deuteronomy' }, abbreviation: { vi: 'Đnl', en: 'Dt' }, order: 5, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'joshua', name: { vi: 'Giô-suê', en: 'Joshua' }, abbreviation: { vi: 'Gs', en: 'Jos' }, order: 6, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'judges', name: { vi: 'Thẩm Phán', en: 'Judges' }, abbreviation: { vi: 'Tl', en: 'Jgs' }, order: 7, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'ruth', name: { vi: 'Rút', en: 'Ruth' }, abbreviation: { vi: 'R', en: 'Ru' }, order: 8, testament: 'old', deuterocanonical: false,
  },
  {
    id: '1-samuel', name: { vi: '1 Sa-mu-en', en: '1 Samuel' }, abbreviation: { vi: '1 Sm', en: '1 Sm' }, order: 9, testament: 'old', deuterocanonical: false,
  },
  {
    id: '2-samuel', name: { vi: '2 Sa-mu-en', en: '2 Samuel' }, abbreviation: { vi: '2 Sm', en: '2 Sm' }, order: 10, testament: 'old', deuterocanonical: false,
  },
  {
    id: '1-kings', name: { vi: '1 Các Vua', en: '1 Kings' }, abbreviation: { vi: '1 V', en: '1 Kgs' }, order: 11, testament: 'old', deuterocanonical: false,
  },
  {
    id: '2-kings', name: { vi: '2 Các Vua', en: '2 Kings' }, abbreviation: { vi: '2 V', en: '2 Kgs' }, order: 12, testament: 'old', deuterocanonical: false,
  },
  {
    id: '1-chronicles', name: { vi: '1 Sử Ký', en: '1 Chronicles' }, abbreviation: { vi: '1 Sb', en: '1 Chr' }, order: 13, testament: 'old', deuterocanonical: false,
  },
  {
    id: '2-chronicles', name: { vi: '2 Sử Ký', en: '2 Chronicles' }, abbreviation: { vi: '2 Sb', en: '2 Chr' }, order: 14, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'ezra', name: { vi: 'Ét-ra', en: 'Ezra' }, abbreviation: { vi: 'Er', en: 'Ezr' }, order: 15, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'nehemiah', name: { vi: 'Nơ-hê-mi-a', en: 'Nehemiah' }, abbreviation: { vi: 'Nkm', en: 'Neh' }, order: 16, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'tobit', name: { vi: 'Tô-bi-a', en: 'Tobit' }, abbreviation: { vi: 'Tb', en: 'Tb' }, order: 17, testament: 'old', deuterocanonical: true,
  },
  {
    id: 'judith', name: { vi: 'Giu-đi-tha', en: 'Judith' }, abbreviation: { vi: 'Gđt', en: 'Jdt' }, order: 18, testament: 'old', deuterocanonical: true,
  },
  {
    id: 'esther', name: { vi: 'Ét-te', en: 'Esther' }, abbreviation: { vi: 'Et', en: 'Est' }, order: 19, testament: 'old', deuterocanonical: false,
  },
  {
    id: '1-maccabees', name: { vi: '1 Ma-ca-bê', en: '1 Maccabees' }, abbreviation: { vi: '1 Mcb', en: '1 Mc' }, order: 20, testament: 'old', deuterocanonical: true,
  },
  {
    id: '2-maccabees', name: { vi: '2 Ma-ca-bê', en: '2 Maccabees' }, abbreviation: { vi: '2 Mcb', en: '2 Mc' }, order: 21, testament: 'old', deuterocanonical: true,
  },
  {
    id: 'job', name: { vi: 'Gióp', en: 'Job' }, abbreviation: { vi: 'G', en: 'Jb' }, order: 22, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'psalms', name: { vi: 'Thánh Vịnh', en: 'Psalms' }, abbreviation: { vi: 'Tv', en: 'Ps' }, order: 23, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'proverbs', name: { vi: 'Châm Ngôn', en: 'Proverbs' }, abbreviation: { vi: 'Cn', en: 'Prv' }, order: 24, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'ecclesiastes', name: { vi: 'Giảng Viên', en: 'Ecclesiastes' }, abbreviation: { vi: 'Gv', en: 'Eccl' }, order: 25, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'song-of-songs', name: { vi: 'Diễm Ca', en: 'Song of Songs' }, abbreviation: { vi: 'Dc', en: 'Sg' }, order: 26, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'wisdom', name: { vi: 'Khôn Ngoan', en: 'Wisdom' }, abbreviation: { vi: 'Kn', en: 'Wis' }, order: 27, testament: 'old', deuterocanonical: true,
  },
  {
    id: 'sirach', name: { vi: 'Huấn Ca', en: 'Sirach' }, abbreviation: { vi: 'Hc', en: 'Sir' }, order: 28, testament: 'old', deuterocanonical: true,
  },
  {
    id: 'isaiah', name: { vi: 'I-sai-a', en: 'Isaiah' }, abbreviation: { vi: 'Is', en: 'Is' }, order: 29, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'jeremiah', name: { vi: 'Giê-rê-mi-a', en: 'Jeremiah' }, abbreviation: { vi: 'Gr', en: 'Jer' }, order: 30, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'lamentations', name: { vi: 'Ai Ca', en: 'Lamentations' }, abbreviation: { vi: 'Ac', en: 'Lam' }, order: 31, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'baruch', name: { vi: 'Ba-rúc', en: 'Baruch' }, abbreviation: { vi: 'Br', en: 'Bar' }, order: 32, testament: 'old', deuterocanonical: true,
  },
  {
    id: 'ezekiel', name: { vi: 'Ê-dê-ki-en', en: 'Ezekiel' }, abbreviation: { vi: 'Ed', en: 'Ez' }, order: 33, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'daniel', name: { vi: 'Đa-ni-en', en: 'Daniel' }, abbreviation: { vi: 'Đn', en: 'Dn' }, order: 34, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'hosea', name: { vi: 'Hô-sê', en: 'Hosea' }, abbreviation: { vi: 'Hs', en: 'Hos' }, order: 35, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'joel', name: { vi: 'Giô-en', en: 'Joel' }, abbreviation: { vi: 'Ge', en: 'Jl' }, order: 36, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'amos', name: { vi: 'A-mốt', en: 'Amos' }, abbreviation: { vi: 'Am', en: 'Am' }, order: 37, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'obadiah', name: { vi: 'Áp-đi-a', en: 'Obadiah' }, abbreviation: { vi: 'Ôv', en: 'Ob' }, order: 38, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'jonah', name: { vi: 'Giô-na', en: 'Jonah' }, abbreviation: { vi: 'Gn', en: 'Jon' }, order: 39, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'micah', name: { vi: 'Mi-kha', en: 'Micah' }, abbreviation: { vi: 'Mk', en: 'Mi' }, order: 40, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'nahum', name: { vi: 'Na-hum', en: 'Nahum' }, abbreviation: { vi: 'Nk', en: 'Na' }, order: 41, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'habakkuk', name: { vi: 'Kha-ba-cúc', en: 'Habakkuk' }, abbreviation: { vi: 'Kb', en: 'Hb' }, order: 42, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'zephaniah', name: { vi: 'Xô-phô-ni-a', en: 'Zephaniah' }, abbreviation: { vi: 'Xp', en: 'Zep' }, order: 43, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'haggai', name: { vi: 'Khác-gai', en: 'Haggai' }, abbreviation: { vi: 'Kg', en: 'Hg' }, order: 44, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'zechariah', name: { vi: 'Da-ca-ri-a', en: 'Zechariah' }, abbreviation: { vi: 'Dcr', en: 'Zec' }, order: 45, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'malachi', name: { vi: 'Ma-la-khi', en: 'Malachi' }, abbreviation: { vi: 'Ml', en: 'Mal' }, order: 46, testament: 'old', deuterocanonical: false,
  },
  {
    id: 'matthew', name: { vi: 'Mát-thêu', en: 'Matthew' }, abbreviation: { vi: 'Mt', en: 'Mt' }, order: 47, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'mark', name: { vi: 'Mác-cô', en: 'Mark' }, abbreviation: { vi: 'Mc', en: 'Mk' }, order: 48, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'luke', name: { vi: 'Lu-ca', en: 'Luke' }, abbreviation: { vi: 'Lc', en: 'Lk' }, order: 49, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'john', name: { vi: 'Gio-an', en: 'John' }, abbreviation: { vi: 'Ga', en: 'Jn' }, order: 50, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'acts', name: { vi: 'Công Vụ Tông Đồ', en: 'Acts' }, abbreviation: { vi: 'Cv', en: 'Acts' }, order: 51, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'romans', name: { vi: 'Rô-ma', en: 'Romans' }, abbreviation: { vi: 'Rm', en: 'Rom' }, order: 52, testament: 'new', deuterocanonical: false,
  },
  {
    id: '1-corinthians', name: { vi: '1 Cô-rinh-tô', en: '1 Corinthians' }, abbreviation: { vi: '1 Cr', en: '1 Cor' }, order: 53, testament: 'new', deuterocanonical: false,
  },
  {
    id: '2-corinthians', name: { vi: '2 Cô-rinh-tô', en: '2 Corinthians' }, abbreviation: { vi: '2 Cr', en: '2 Cor' }, order: 54, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'galatians', name: { vi: 'Ga-lát', en: 'Galatians' }, abbreviation: { vi: 'Gl', en: 'Gal' }, order: 55, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'ephesians', name: { vi: 'Ê-phê-sô', en: 'Ephesians' }, abbreviation: { vi: 'Ep', en: 'Eph' }, order: 56, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'philippians', name: { vi: 'Phi-líp', en: 'Philippians' }, abbreviation: { vi: 'Pl', en: 'Phil' }, order: 57, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'colossians', name: { vi: 'Cô-lô-se', en: 'Colossians' }, abbreviation: { vi: 'Cl', en: 'Col' }, order: 58, testament: 'new', deuterocanonical: false,
  },
  {
    id: '1-thessalonians', name: { vi: '1 Tê-sa-lô-ni-ca', en: '1 Thessalonians' }, abbreviation: { vi: '1 Tx', en: '1 Thes' }, order: 59, testament: 'new', deuterocanonical: false,
  },
  {
    id: '2-thessalonians', name: { vi: '2 Tê-sa-lô-ni-ca', en: '2 Thessalonians' }, abbreviation: { vi: '2 Tx', en: '2 Thes' }, order: 60, testament: 'new', deuterocanonical: false,
  },
  {
    id: '1-timothy', name: { vi: '1 Ti-mô-thê', en: '1 Timothy' }, abbreviation: { vi: '1 Tm', en: '1 Tm' }, order: 61, testament: 'new', deuterocanonical: false,
  },
  {
    id: '2-timothy', name: { vi: '2 Ti-mô-thê', en: '2 Timothy' }, abbreviation: { vi: '2 Tm', en: '2 Tm' }, order: 62, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'titus', name: { vi: 'Ti-tô', en: 'Titus' }, abbreviation: { vi: 'Tt', en: 'Ti' }, order: 63, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'philemon', name: { vi: 'Phi-lê-môn', en: 'Philemon' }, abbreviation: { vi: 'Plm', en: 'Phlm' }, order: 64, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'hebrews', name: { vi: 'Híp-ri', en: 'Hebrews' }, abbreviation: { vi: 'Hr', en: 'Heb' }, order: 65, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'james', name: { vi: 'Gia-cô-bê', en: 'James' }, abbreviation: { vi: 'Gc', en: 'Jas' }, order: 66, testament: 'new', deuterocanonical: false,
  },
  {
    id: '1-peter', name: { vi: '1 Phê-rô', en: '1 Peter' }, abbreviation: { vi: '1 Pr', en: '1 Pt' }, order: 67, testament: 'new', deuterocanonical: false,
  },
  {
    id: '2-peter', name: { vi: '2 Phê-rô', en: '2 Peter' }, abbreviation: { vi: '2 Pr', en: '2 Pt' }, order: 68, testament: 'new', deuterocanonical: false,
  },
  {
    id: '1-john', name: { vi: '1 Gio-an', en: '1 John' }, abbreviation: { vi: '1 Ga', en: '1 Jn' }, order: 69, testament: 'new', deuterocanonical: false,
  },
  {
    id: '2-john', name: { vi: '2 Gio-an', en: '2 John' }, abbreviation: { vi: '2 Ga', en: '2 Jn' }, order: 70, testament: 'new', deuterocanonical: false,
  },
  {
    id: '3-john', name: { vi: '3 Gio-an', en: '3 John' }, abbreviation: { vi: '3 Ga', en: '3 Jn' }, order: 71, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'jude', name: { vi: 'Giu-đa', en: 'Jude' }, abbreviation: { vi: 'Gđ', en: 'Jude' }, order: 72, testament: 'new', deuterocanonical: false,
  },
  {
    id: 'revelation', name: { vi: 'Khải Huyền', en: 'Revelation' }, abbreviation: { vi: 'Kh', en: 'Rv' }, order: 73, testament: 'new', deuterocanonical: false,
  },
];
