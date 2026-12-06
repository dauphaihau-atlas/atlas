import type { PlaceContext } from '../schema';

/**
 * Authored Biblical context for places where a generated reference span is not
 * enough. Keys are OpenBible-derived place slugs. References are curated
 * passage ids that already mention the place.
 */
export type EditorialPlaceContext = {
  summary: PlaceContext;
  keyReferenceIds: string[];
};

export const PLACE_CONTEXTS: Record<string, EditorialPlaceContext> = {
  jerusalem: {
    summary: {
      vi: 'Đa-vít trị vì tại Giê-ru-sa-lem. Thành này về sau là bối cảnh những ngày cuối của Đức Giê-su và lời rao giảng của các tông đồ tại lễ Ngũ Tuần.',
      en: 'David ruled from Jerusalem. The city later became the setting for the final days of Jesus and the preaching of the apostles at Pentecost.',
    },
    keyReferenceIds: [
      'ref-2-samuel-5-5',
      'ref-matthew-20-17-18',
      'ref-acts-2-5',
    ],
  },
  egypt: {
    summary: {
      vi: 'Ai-cập vừa là nơi trú ẩn vừa là nơi nô lệ: Áp-ra-ham đến đó trong nạn đói, Ít-ra-en bị nô lệ tại đó trước cuộc xuất hành, và Thánh Gia trốn sang đó để tránh vua Hê-rô-đê.',
      en: 'Egypt was both refuge and place of bondage: Abraham went there during famine, Israel was enslaved there before the Exodus, and the Holy Family fled there from Herod.',
    },
    keyReferenceIds: [
      'ref-genesis-12-10',
      'ref-exodus-1-1',
      'ref-matthew-2-13-15',
    ],
  },
  'babylon-1': {
    summary: {
      vi: 'Ba-by-lôn gắn với tháp Ba-ben, cuộc lưu đày của Giu-đa và việc Đa-ni-en phục vụ tại triều đình vua Ba-by-lôn.',
      en: 'Babylon is remembered for the tower of Babel, the exile of Judah, and Daniel serving in its royal court.',
    },
    keyReferenceIds: [
      'ref-2-kings-25-8',
      'ref-daniel-1-1',
      'ref-2-chronicles-36-20',
    ],
  },
  jordan: {
    summary: {
      vi: 'Sông Gio-đan đánh dấu việc Ít-ra-en vượt qua để vào Đất Hứa và về sau là nơi Đức Giê-su chịu phép rửa bởi ông Gio-an.',
      en: 'The Jordan marked the crossing of Israel into the promised land and later the baptism of Jesus by John.',
    },
    keyReferenceIds: [
      'ref-joshua-3-1',
      'ref-matthew-3-13',
      'ref-mark-1-9',
    ],
  },
  'galilee-1': {
    summary: {
      vi: 'Ga-li-lê là vùng rao giảng của Đức Giê-su, nơi Người giảng dạy, gọi các môn đệ và làm dấu lạ đầu tiên tại Ca-na.',
      en: 'Galilee was the ministry region of Jesus, where he taught, called disciples, and worked his first sign at Cana.',
    },
    keyReferenceIds: [
      'ref-matthew-4-12',
      'ref-mark-1-14',
      'ref-john-2-11',
    ],
  },
  'bethel-1': {
    summary: {
      vi: 'Bê-tên là nơi Gia-cóp thấy chiếc thang lên trời; về sau Giê-rô-bô-am biến nơi đây thành đền thánh của vương quốc phía bắc.',
      en: 'Bethel was where Jacob saw the ladder to heaven; later Jeroboam made it a royal sanctuary of the northern kingdom.',
    },
    keyReferenceIds: [
      'ref-genesis-28-19',
      'ref-1-kings-12-29-30',
    ],
  },
  'jericho-1': {
    summary: {
      vi: 'Giê-ri-cô là thành đầu tiên Ít-ra-en chiếm được sau khi qua sông Gio-đan, và về sau là bối cảnh hành trình cuối của Ê-li-a và Ê-li-sa.',
      en: 'Jericho was the first city taken by Israel after crossing the Jordan, and later the setting for the final journey of Elijah and Elisha.',
    },
    keyReferenceIds: [
      'ref-joshua-6-1-2',
      'ref-2-kings-2-15',
      'ref-1-kings-16-34',
    ],
  },
  hebron: {
    summary: {
      vi: 'Hếp-rôn là nơi chôn cất các tổ phụ và là thủ đô đầu tiên của Đa-vít trước khi ông chiếm Giê-ru-sa-lem.',
      en: 'Hebron was the burial place of the patriarchs and the first capital of David before he took Jerusalem.',
    },
    keyReferenceIds: [
      'ref-genesis-13-18',
      'ref-2-samuel-5-3',
      'ref-genesis-23-2',
    ],
  },
  damascus: {
    summary: {
      vi: 'Đa-mát là nơi Sao-lô ngã xuống và được sai đi chữa lành, đồng thời là đối tượng của các lời sấm ngôn, trong đó có sấm ngôn của I-sai-a.',
      en: 'Damascus was the city of the conversion of Saul and a recurring subject of prophetic judgment, including the oracle of Isaiah.',
    },
    keyReferenceIds: [
      'ref-acts-9-3',
      'ref-isaiah-17-1',
      'ref-1-kings-19-15',
    ],
  },
  'bethlehem-1': {
    summary: {
      vi: 'Bết-lê-hem là quê hương của Đa-vít và là nơi các Tin Mừng ghi nhận Đức Giê-su sinh ra.',
      en: 'Bethlehem was the hometown of David and the place the Gospels name as the birthplace of Jesus.',
    },
    keyReferenceIds: [
      'ref-matthew-2-1',
      'ref-luke-2-4',
      'ref-1-samuel-16-1',
    ],
  },
  nazareth: {
    summary: {
      vi: 'Na-xa-rét là quê hương của Đức Giê-su, nơi thiên thần báo tin Người sinh ra và nơi Người bị khước từ tại hội đường.',
      en: 'Nazareth was the hometown of Jesus, where the angel announced his birth and where he was rejected at the synagogue.',
    },
    keyReferenceIds: [
      'ref-luke-1-26',
      'ref-matthew-2-23',
      'ref-luke-4-16',
    ],
  },
  'mount-sinai': {
    summary: {
      vi: 'Núi Xi-nai là nơi Thiên Chúa lập giao ước với Ít-ra-en và ban Lề Luật, và về sau là nơi Ê-li-a gặp Thiên Chúa.',
      en: 'Mount Sinai was where God made the covenant with Israel and gave the Law, and where Elijah later met God.',
    },
    keyReferenceIds: [
      'ref-exodus-19-2',
      'ref-exodus-19-18',
      'ref-acts-7-38',
    ],
  },
  capernaum: {
    summary: {
      vi: 'Ca-bê-na-um trở thành căn cứ rao giảng của Đức Giê-su tại Ga-li-lê, nơi Người giảng dạy, chữa lành và nói về bánh hằng sống.',
      en: 'Capernaum became the ministry base of Jesus in Galilee, where he taught, healed, and gave the bread-of-life discourse.',
    },
    keyReferenceIds: [
      'ref-matthew-4-13',
      'ref-mark-1-21',
      'ref-john-6-59',
    ],
  },
};
