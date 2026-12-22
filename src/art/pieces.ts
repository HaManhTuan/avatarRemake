import { blank, flipRows, fromRows, mirrored, type Palette, type Pixels, stamp } from './pixelArt.ts';

export type Gender = 'male' | 'female';
export type Pose = 'stand' | 'walk1' | 'pass' | 'walk2' | 'rod' | 'droop' | 'lean';
export type Face = 'normal' | 'yawn' | 'happy' | 'sad' | 'shock' | 'tired';

export const SAMPLE_POSES: Pose[] = ['stand', 'walk1', 'pass', 'walk2', 'rod', 'droop', 'lean'];
export const SAMPLE_FACES: Face[] = ['normal', 'yawn', 'happy', 'sad', 'shock', 'tired'];

// ---- Màu dùng chung ----
const BASE: Palette = {
  K: '#4a2a20', // viền
  S: '#ffdcb8',
  s: '#f0b48c',
  P: '#ff9f9a', // má hồng
  E: '#5b3522', // mống mắt
  e: '#a4663a',
  D: '#2a1712', // con ngươi, mi
  W: '#ffffff',
  M: '#8e2f35', // trong miệng
  T: '#f47a80', // lưỡi
  C: '#6cc6f5', // nước mắt, mồ hôi
  c: '#c9ecff',
  v: '#d99a86', // quầng mắt mệt
};

// ---- Đầu 22x19 ----
const HEAD = mirrored([
  '......KKKKK',
  '....KKSSSSS',
  '..KKSSSSSSS',
  '.KSSSSSSSSS',
  '.KSSSSSSSSS',
  'KSSSSSSSSSS',
  'KSSSSSSSSSS',
  'KSSSSSSSSSS',
  'KSSSSSSSSSS',
  'KSSSSSSSSSS',
  'KSSSSSSSSSS',
  'KsSSSSSSSSS',
  'KsSSSSSSSSS',
  '.KSSSSSSSSS',
  '.KsSSSSSSSS',
  '..KsSSSSSSS',
  '...KKsSSSSS',
  '.....KKssss',
  '.......KKKK',
]);

// ---- Mặt: ghép từ mắt, chân mày, miệng trên ô 20x11, đặt tại (1, 8) của đầu ----
interface FaceParts {
  eye: string[];
  eyeY: number;
  mirrorEye?: boolean;
  mouth: string[];
  mouthY: number;
  brow?: string[];
  browY?: number;
  extra?: { rows: string[]; x: number; y: number }[];
}

const DROP = ['.C.', 'CcC', 'CCC'];
const FACES: Record<Face, FaceParts> = {
  normal: {
    eye: ['.DD.', 'DWED', 'DWED', 'DEeD', 'DeeD', '.DD.'],
    eyeY: 1,
    mouth: ['K..K', '.KK.'],
    mouthY: 7,
  },
  yawn: {
    eye: ['D...', '.DDD'],
    eyeY: 2,
    mirrorEye: true,
    mouth: ['.KKKK.', 'KMMMMK', 'KTTTTK', '.KKKK.'],
    mouthY: 5,
    extra: [{ rows: DROP, x: 17, y: 4 }],
  },
  happy: {
    eye: ['.DD.', 'DDDD', 'D..D'],
    eyeY: 2,
    mouth: ['KKKKKK', 'KWWWWK', '.KTTK.', '..KK..'],
    mouthY: 5,
  },
  sad: {
    eye: ['DWWD', 'DWED', 'DccD', '.DD.'],
    eyeY: 3,
    brow: ['...K', '.KK.', 'K...'],
    browY: 0,
    mouth: ['.KK.', 'K..K'],
    mouthY: 7,
    extra: [
      { rows: ['Cc', 'CC', 'cC', 'CC'], x: 3, y: 7 },
      { rows: ['cC', 'CC', 'Cc', 'CC'], x: 15, y: 7 },
    ],
  },
  shock: {
    eye: ['.DDD.', 'DWWWD', 'DWDWD', 'DWDWD', 'DWWWD', '.DDD.'],
    eyeY: 0,
    mouth: ['.KK.', 'KMMK', '.KK.'],
    mouthY: 6,
  },
  tired: {
    eye: ['vvvv', 'DDDD', 'DEED', '.DD.', '.vv.'],
    eyeY: 2,
    mouth: ['.KK.', 'K..K'],
    mouthY: 7,
    extra: [{ rows: DROP, x: 17, y: 5 }],
  },
};

function drawFace(gender: Gender, face: Face): Pixels {
  const f = FACES[face];
  const p = blank(20, 11);
  const put = (rows: string[], x: number, y: number) => stamp(p, fromRows(rows, BASE), x, y);
  if (face !== 'tired') {
    put(['PPP', 'PPP'], 0, 7);
    put(['PPP', 'PPP'], 17, 7);
  }
  const w = f.eye[0]!.length;
  const left = 5 - Math.floor(w / 2);
  put(f.eye, left, f.eyeY);
  put(f.mirrorEye ? flipRows(f.eye) : f.eye, 20 - left - w, f.eyeY);
  if (gender === 'female' && !f.mirrorEye) {
    // mi cong ở đuôi mắt
    put(['D'], left - 1, f.eyeY + 1);
    put(['D'], 20 - left, f.eyeY + 1);
  }
  if (f.brow) {
    put(f.brow, 3, f.browY!);
    put(flipRows(f.brow), 20 - 3 - f.brow[0]!.length, f.browY!);
  }
  put(f.mouth, 10 - f.mouth[0]!.length / 2, f.mouthY);
  for (const e of f.extra ?? []) put(e.rows, e.x, e.y);
  return p;
}

// ---- Bộ đồ ----
interface Outfit {
  palette: Palette;
  body: string[]; // 18x24
  /** Số dòng đầu của `body` giữ nguyên khi đi; phần dưới thay bằng chân bước. */
  hem: number;
  /** Chân nhìn chếch, mặt quay sang phải. Bước sải thấp hơn một dòng vì người nhún xuống. */
  legs: { stride: string[]; pass: string[] };
  hairFront: string[]; // 26 rộng
  hairBack?: string[]; // 32 rộng
}

const SHORTS: Pick<Outfit, 'hem' | 'legs'> = {
  hem: 10,
  legs: {
    stride: [
      '..KLLLLLLLLLLLLK..',
      '..KLLLLLLLLLLLLK..',
      '.KlllLLLLLLLLLLK..',
      'KllllKKKLLLLLLLK..',
      'KlllK...KLLLLLLK..',
      'KssK.....KKSSSSK..',
      'KssK.......KSSSK..',
      'KWWK........KSSK..',
      'KOOK........KWWK..',
      'KOOOK.......KOOOK.',
      'KWOOK.......KOOOOK',
      '.KKKK.......KWWWWK',
      '............KKKKKK',
    ],
    pass: [
      '..KLLLLLLLLLLLLK..',
      '...KLLLLLLLLLLK...',
      '...KLLLLLLLLLLK...',
      '...KllLLLLLLLK....',
      '..KllllKLLLLLK....',
      '..KssKKKSSSSK.....',
      '.KssK..KSSSK......',
      'KOWK...KSSSK......',
      'KOOK...KsSSK......',
      'KOOK...KWWWK......',
      '.KK....KOOOOK.....',
      '.......KOOOOOK....',
      '.......KWWWWWK....',
      '.......KKKKKKK....',
    ],
  },
};
const SKIRT: Pick<Outfit, 'hem' | 'legs'> = {
  hem: 16,
  legs: {
    stride: [
      '..KssK....KSSK....',
      '.KssK......KSSK...',
      'KWWK........KWWK..',
      'KOOK........KOOOK.',
      'KOOOK.......KOOOOK',
      '.KKKK.......KOOOOK',
      '............KKKKKK',
    ],
    pass: [
      '...KssKKSSK.......',
      '..KssK.KSSK.......',
      '.KWWK..KSSK.......',
      '.KOOK..KWWK.......',
      '.KOOK..KWWK.......',
      '..KK...KOOOK......',
      '.......KOOOOK.....',
      '.......KKKKKK.....',
    ],
  },
};
/** Đổi chân trước với chân sau: chân ở xa luôn sẫm hơn. */
const SWAP: Record<string, string> = { L: 'l', l: 'L', S: 's', s: 'S' };
const otherLeg = (rows: string[]) => rows.map((r) => r.replace(/[LlSs]/g, (c) => SWAP[c]!));

/** Thân theo dáng; ngoài lúc đi thì mọi dáng dùng chung một thân. */
export function bodyRows(o: Outfit, pose: Pose): string[] {
  const top = o.body.slice(0, o.hem);
  if (pose === 'walk1') return [...top, ...o.legs.stride];
  if (pose === 'walk2') return [...top, ...otherLeg(o.legs.stride)];
  if (pose === 'pass') return [...top, ...o.legs.pass];
  return o.body;
}
export const isWalk = (pose: Pose): boolean => pose === 'walk1' || pose === 'walk2' || pose === 'pass';

const OUTFITS: Record<'male1' | 'female1', Outfit> = {
  // Áo thun kẻ, quần lửng
  male1: {
    ...SHORTS,
    palette: {
      A: '#3f8fe0', a: '#2b69b4', B: '#ffffff', L: '#c98a45', l: '#a06a30', O: '#e2473f', Y: '#ffd34d',
      H: '#4b3026', h: '#33201a', i: '#7d5540',
    },
    body: mirrored([
      '......Kss',
      '...KKKAss',
      '..KAAAAAA',
      '..KAAAAAA',
      '..KBBBBBB',
      '..KBBBBBB',
      '..KAAAAAA',
      '..KAAAAAA',
      '..KaaAAAA',
      '..KaaaaaA',
      '..KLLLLLL',
      '..KLLLLLL',
      '..KLLLLLK',
      '..KLLLLK.',
      '..KllllK.',
      '...KSSK..',
      '...KSSK..',
      '...KSSK..',
      '...KsSK..',
      '...KWWK..',
      '..KOOOK..',
      '.KOOOOOK.',
      '.KWWWWWK.',
      '.KKKKKKK.',
    ]),
    hairFront: [
      '..........KK...KK.........',
      '.....KKK.KHHKKKHHK.KK.....',
      '....KHHHKHHHHHHHHHKHHK....',
      '...KHHHHHHiiiiHHHHHHHHK...',
      '..KHHHHHiiiiiiiHHHHHHHHK..',
      '.KHHHHHiiHHHHHiiHHHHHHHHK.',
      '.KHHHHHHHHHHHHHHHHHHHHHHK.',
      'KHHHHHHHHHHHHHHHHHHHHHHHHK',
      'KHHHHHhHHHHHhHHHHhHHHHhHHK',
      'KHHHhhhhHHhhhhHHhhhHHhhhHK',
      'KHHhK.KhHhK.KhHhK.KhHhKhHK',
      'KHhK...KhK...KhK...KhK.KHK',
      'KHhK....K.....K.....K..KHK',
      '.KhK...................KK.',
      '.KK.......................',
    ],
  },
  // Váy yếm, tóc hai chùm
  female1: {
    ...SKIRT,
    palette: {
      A: '#ff6f9f', a: '#d94a7c', B: '#fff4e0', L: '#ff6f9f', l: '#d94a7c', O: '#b23a6a', Y: '#ffd34d',
      H: '#b8632c', h: '#8a441c', i: '#e59a55',
    },
    body: mirrored([
      '......Kss',
      '...KKKBss',
      '..KBBBBBB',
      '..KBABBBB',
      '..KBAABBB',
      '...KAAAAA',
      '...KAAAAA',
      '...KYYYYY',
      '...KAAAAA',
      '..KAAAAAA',
      '..KAAaAAA',
      '.KAAAaAAA',
      '.KAAaAAAa',
      'KAAAaAAAa',
      'KBBBBBBBB',
      'KKKKKKKKK',
      '...KSSK..',
      '...KSSK..',
      '...KsSK..',
      '...KWWK..',
      '...KWWK..',
      '..KOOOK..',
      '..KOOOOK.',
      '..KKKKKK.',
    ]),
    hairFront: mirrored([
      '.............',
      '.......KKKKKK',
      '.....KKHHHHHH',
      '...KKHHHHiiii',
      '..KHHHHiiiiHH',
      '.KHHHHiHHHHHH',
      '.KHHHHHHHHHHH',
      'KHHHHHHHHHHHH',
      'KHHHHHHHHHHHH',
      'YYKHHhHHHhHHH',
      'YYYKhhhHhhhHH',
      'YYKhKKhhhKhhh',
      'KHhK..KKK.KKK',
      'KHhK.........',
      'KHhK.........',
      'KhK..........',
      '.K...........',
    ]),
    hairBack: mirrored([
      '.KKKK...........',
      'KHHHHK..........',
      'KHiHHK..........',
      'KiHHHK..........',
      'KiHHHK..........',
      'KHHHHK..........',
      'KHHHhK..........',
      'KHHHhK..........',
      '.KHHhK..........',
      '.KHhK...........',
      '..KhK...........',
      '...K............',
    ]),
  },
};

/** NPC dùng chung thân, đầu, mặt; chỉ khác mũ, tóc và bảng màu. */
const NPCS: Record<string, Outfit> = {
  maleLaoNgu: {
    palette: { A: '#7a8f9c', a: '#5c707d', B: '#8fa5b2', L: '#5a6b52', l: '#43523e', O: '#8a5630', Y: '#f2d58a', y: '#d3aa58', H: '#e8edf0', h: '#b9c4ca', w: '#cfd8dc' },
    ...SHORTS,
    body: OUTFITS.male1.body,
    hairFront: mirrored([
      '............K',
      '..........KKY',
      '........KKYYY',
      '......KKYYYYY',
      '....KKYYyYYYY',
      '..KKYYYYYyYYY',
      'KKYYYyYYYYYYY',
      'KyyyyyyyyyyyY',
      'KKKKKKKKKKKKK',
      '.KHHhHHHhhHHH',
      '.KHhKKhK.KKhh',
      '.KHK.........',
      '.KHK.........',
      '.KHK.........',
      '.KK..........',
      '.............',
      '.............',
      '.............',
      '...KKKK.KKKKK',
      '....KWWKWWWWW',
      '....KWWWWWwWW',
      '.....KWWwWWWW',
      '......KKWWWwW',
      '........KKWWW',
      '..........KKK',
    ]),
  },
  femaleHangRong: {
    palette: { A: '#8a5fc0', a: '#6a449c', B: '#c9a8ea', L: '#33304a', l: '#33304a', O: '#5a3820', Y: '#f2d58a', y: '#d3aa58', H: '#3a2620', h: '#251713' },
    ...SKIRT,
    body: OUTFITS.female1.body,
    hairFront: mirrored([
      '............K',
      '..........KKY',
      '........KKYYY',
      '......KKYYYYY',
      '....KKYYyYYYY',
      '..KKYYYYYyYYY',
      'KKYYYyYYYYYYY',
      'KyyyyyyyyyyyY',
      'KKKKKKKKKKKKK',
      '.KHHhHHHhhHHH',
      '.KHhKKhK.KKhh',
      '.KHK.........',
      '.KHK.........',
      '.KHK.........',
      '.KHK.........',
      '.KHK.........',
      '..K..........',
    ]),
  },
  maleThuongLai: {
    palette: { A: '#e8a33c', a: '#c07f22', B: '#fff4e0', L: '#3d5a80', l: '#2c4361', O: '#5a3820', R: '#2f7d5a', r: '#215c41', Y: '#ffd34d', H: '#3a2620', h: '#251713' },
    ...SHORTS,
    body: OUTFITS.male1.body,
    hairFront: mirrored([
      '.............',
      '.......KKKKKK',
      '.....KKRRRRRR',
      '....KRRRRRRRR',
      '...KRRRRRRRRR',
      '..KRRRRRRRRRR',
      '..KrrrrrrrrrR',
      '.KKKKKKKKKKKK',
      '.KRRRRRRRRRRR',
      '..KKKKKKKKKKK',
      '.KHhK........',
      '.KHhK........',
      '.KhK.........',
      '.KhK.........',
      '.KK..........',
      '.............',
      '.............',
      '.............',
      '........KHHHK',
      '.......KHHK.K',
    ]),
  },
};

// ---- Tay, theo dáng. Vẽ tay trái; tay phải soi gương nếu không khai báo riêng ----
const ARM_DOWN = ['.KKK', 'KAAK', 'KAAK', 'KAAK', 'KaaK', 'KSSK', 'KSSK', 'KSSK', 'KssK', '.KK.'];
const ARM_SWING = ['...KKK', '..KAAK', '..KAAK', '.KAAK.', '.KSSK.', 'KSSK..', 'KSSK..', '.KK...'];
const ARM_UP = ['.KK...', 'KSSK..', 'KSSK..', '.KSSK.', '.KSAAK', '..KAAA', '...KKK'];
const ARM_FRONT = ['KKKKKKKKK.', 'AAAAKSSSSK', 'AAAAKSSSSK', 'KKKKKKKKK.'];

interface Placed {
  x: number;
  y: number;
}
interface PoseDef {
  head: Placed;
  body: Placed;
  armLeft: Placed & { rows: string[] };
  armRight: Placed & { rows: string[] };
}

export const POSES: Record<Pose, PoseDef> = {
  stand: {
    head: { x: 5, y: 6 },
    body: { x: 7, y: 22 },
    armLeft: { rows: ARM_DOWN, x: 6, y: 24 },
    armRight: { rows: flipRows(ARM_DOWN), x: 22, y: 24 },
  },
  // Tay đánh ngược với chân: nhịp 1 dang ra hai phía, nhịp 2 khép vào trước bụng.
  walk1: {
    head: { x: 5, y: 7 },
    body: { x: 7, y: 23 },
    armLeft: { rows: ARM_SWING, x: 3, y: 25 },
    armRight: { rows: flipRows(ARM_SWING), x: 22, y: 25 },
  },
  walk2: {
    head: { x: 5, y: 7 },
    body: { x: 7, y: 23 },
    armLeft: { rows: flipRows(ARM_SWING), x: 7, y: 25 },
    armRight: { rows: ARM_SWING, x: 19, y: 25 },
  },
  pass: {
    head: { x: 5, y: 6 },
    body: { x: 7, y: 22 },
    armLeft: { rows: ARM_DOWN, x: 6, y: 24 },
    armRight: { rows: flipRows(ARM_DOWN), x: 22, y: 24 },
  },
  rod: {
    head: { x: 5, y: 6 },
    body: { x: 7, y: 22 },
    armLeft: { rows: ARM_DOWN, x: 6, y: 24 },
    armRight: { rows: ARM_FRONT, x: 20, y: 26 },
  },
  droop: {
    head: { x: 5, y: 8 },
    body: { x: 7, y: 22 },
    armLeft: { rows: ARM_DOWN, x: 6, y: 26 },
    armRight: { rows: flipRows(ARM_DOWN), x: 22, y: 26 },
  },
  lean: {
    head: { x: 5, y: 5 },
    body: { x: 7, y: 22 },
    armLeft: { rows: ARM_UP, x: 3, y: 20 },
    armRight: { rows: flipRows(ARM_UP), x: 23, y: 20 },
  },
};

// ---- Bong bóng 17x15 ----
const BUBBLE = [
  '..KKKKKKKKKKKKK..',
  '.KWWWWWWWWWWWWWK.',
  ...Array<string>(9).fill('KWWWWWWWWWWWWWWWK'),
  '.KWWWWWWWWWWWWWK.',
  '..KKKKWWWKKKKKK..',
  '.....KWWK........',
  '.....KKK.........',
];
const R = '#e2473f';
const ICONS: Record<string, { rows: string[]; palette: Palette; x: number; y: number }> = {
  shock: { rows: ['RRR', 'RRR', 'RRR', 'RRR', '.R.', '...', 'RRR', 'RRR'], palette: { R }, x: 7, y: 2 },
  sleep: {
    rows: ['BBBBB......', '...B.......', '..B..BBBB..', '.B.....B...', 'BBBBB.B....', '.....BBBB..'],
    palette: { B: '#3d6fc0' }, x: 4, y: 3,
  },
  happy: {
    rows: ['...Y.....', '...Y...Y.', '..YYY.YYY', 'YYYYYYYY.', '..YYY....', '...Y..Y..', '...Y.YYY.', '......Y..'],
    palette: { Y: '#f5a800' }, x: 4, y: 2,
  },
  sad: { rows: ['BB..BB..BB', 'BB..BB..BB'], palette: { B: '#5d6b78' }, x: 4, y: 6 },
  tired: {
    rows: ['...C...', '..CCC..', '..CCC..', '.CcCCC.', 'CCcCCCC', 'CCcCCCC', '.CCCCC.', '..CCC..'],
    palette: BASE, x: 5, y: 2,
  },
};

// ---- Lấy mảnh theo mã ----
const cache = new Map<string, Pixels>();

/**
 * Chuẩn bị mọi mảnh hình. Mảng pixel nằm sẵn trong code nên xong ngay; nguồn PNG
 * về sau chỉ cần thay cặp loadArt/piece (ADR 0002).
 */
export async function loadArt(): Promise<void> {
  if (cache.size) return;
  cache.set('head', fromRows(HEAD, BASE));
  for (const g of ['male', 'female'] as const)
    for (const face of SAMPLE_FACES) {
      const front = drawFace(g, face);
      cache.set(`face/${g}/${face}`, front);
      // quay mặt chếch theo hướng đi
      const turned = blank(front.width, front.height);
      stamp(turned, front, 2, 0);
      // phần khuất sau má bên kia
      for (let y = 0; y < turned.height; y++) turned.data.fill(0, (y * 20 + (y < 7 ? 19 : 17)) * 4, (y + 1) * 20 * 4);
      cache.set(`face/${g}/${face}/turned`, turned);
    }
  for (const [name, o] of Object.entries({ ...OUTFITS, ...NPCS })) {
    const pal = { ...BASE, ...o.palette };
    cache.set(`${name}/hairFront`, fromRows(o.hairFront, pal));
    if (o.hairBack) cache.set(`${name}/hairBack`, fromRows(o.hairBack, pal));
    for (const pose of SAMPLE_POSES) {
      cache.set(`${name}/body/${pose}`, fromRows(bodyRows(o, pose), pal));
      cache.set(`${name}/armLeft/${pose}`, fromRows(POSES[pose].armLeft.rows, pal));
      cache.set(`${name}/armRight/${pose}`, fromRows(POSES[pose].armRight.rows, pal));
    }
  }
  for (const [name, icon] of Object.entries(ICONS)) {
    const p = fromRows(BUBBLE, BASE);
    stamp(p, fromRows(icon.rows, icon.palette), icon.x, icon.y);
    cache.set(`bubble/${name}`, p);
  }
}

export const hasPiece = (id: string): boolean => cache.has(id);

export function piece(id: string): Pixels {
  const p = cache.get(id);
  if (!p) throw new Error(`không có mảnh hình ${id}`);
  return p;
}
