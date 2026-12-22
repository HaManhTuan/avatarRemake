import type { SceneId } from '../save.ts';
import type { Facing, NpcId, Point, SpotHint, TargetId } from '../types.ts';
import { LAKES } from './lakes.ts';

export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export interface Ellipse {
  x: number;
  y: number;
  rx: number;
  ry: number;
}
export type RegionId = 'ground' | 'left' | 'right' | 'front' | 'bridge' | 'cape';
export type SpotId = 'left' | 'right' | 'bridge' | 'tip' | 'ring';
export type PropId = 'cart' | 'stall';

export interface Target {
  /** Click trúng một trong các vùng này là chọn vật. */
  hits: Rect[];
  /** Chỗ nhân vật đứng khi tới nơi. */
  stand: Point;
  /** Tên ghi ở mũi tên chỉ xuống vật; (x, y) là đáy chữ. */
  label?: Point & { text: string };
}

/** Vùng đi được, tính theo bàn chân. Chỉ `world.ts` cần biết hai hình này khác nhau thế nào. */
export type Walk =
  /** Mỗi điểm nối nằm trong cả hai vùng mà nó nối. */
  | { kind: 'rects'; regions: Partial<Record<RegionId, Rect>>; links: Point[] }
  /** Vành quanh hồ: `area` trừ đi elip `shore`. */
  | { kind: 'ring'; area: Rect; shore: Ellipse };

/** Chỗ câu (BR6): các hình chữ nhật, hoặc dải sát bờ hồ tròn tới `band` lần bán kính bờ. `face` là hướng quay ra nước; `null` thì giữ hướng đang quay. */
export type Spot = { face: Facing | null } & (
  | {
      areas: Rect[];
      /** Phao cách bàn chân bao xa: `x` về phía trước mặt, `y` xuống dưới. */
      float: Point;
    }
  | { band: number }
);

export interface Scene {
  spawn: Point;
  walk: Walk;
  targets: Partial<Record<TargetId, Target>>;
  npcs: (Point & { id: NpcId; name: string })[];
  /** Vật che được nhân vật; `x` là mép trái, `y` là chân. */
  props: (Point & { id: PropId })[];
  /** Chỉ có ở hồ. */
  lake?: {
    spots: Partial<Record<SpotId, Spot>>;
    /** Gợi ý khi đứng ngoài chỗ câu. */
    hint: SpotHint;
    /** Mặt nước nhìn thấy trong hình. */
    pond: Rect & { r: number };
    /** Mặt cầu nhìn thấy trong hình; click lên đây thì lên cầu. */
    bridge?: Rect;
  };
}

const rect = (x0: number, y0: number, x1: number, y1: number): Rect => ({ x0, y0, x1, y1 });
const body = ({ x, y }: Point) => rect(x - 14, y - 46, x + 14, y + 2);
const busLabel = (x: number, y: number) => ({ x, y, text: 'Bến xe' });

/** Hệ tọa độ 480x240. */
const village: Scene = {
  spawn: { x: 240, y: 192 },
  walk: { kind: 'rects', regions: { ground: rect(14, 170, 466, 213), front: rect(206, 118, 268, 175) }, links: [{ x: 238, y: 172 }] },
  targets: {
    bus_stop: { hits: [rect(76, 128, 196, 200)], stand: { x: 136, y: 209 }, label: busLabel(136, 111) },
    quest_board: { hits: [rect(362, 168, 412, 212)], stand: { x: 348, y: 211 }, label: { x: 387, y: 159, text: 'Nhiệm vụ' } },
    // Tiệm Câu và Lão Ngư là cùng một đích (FR31)
    rod_shop: { hits: [rect(318, 50, 446, 158)], stand: { x: 330, y: 172 }, label: { x: 382, y: 37, text: 'Tiệm Câu' } },
  },
  npcs: [],
  props: [],
};

const npc = (id: NpcId, x: number, y: number) => ({ id, name: { rod_shop: 'Lão Ngư', food_shop: 'Cô Hàng Rong', fish_shop: 'Thương Lái' }[id], x, y });
const shop = (at: Point, stall: Rect, stand: Point) => ({ hits: [body(at), stall], stand });

/** Hồ Sinh Thái: ao chữ nhật có cầu. */
const [rod, food, fish] = [npc('rod_shop', 424, 116), npc('food_shop', 224, 232), npc('fish_shop', 340, 232)];
const busAtEco = rect(0, 178, 48, 234);
const eco: Scene = {
  spawn: { x: 60, y: 216 },
  walk: {
    kind: 'rects',
    regions: { left: rect(44, 84, 88, 212), right: rect(392, 84, 436, 212), front: rect(48, 208, 468, 236), bridge: rect(84, 136, 396, 150) },
    links: [{ x: 68, y: 210 }, { x: 412, y: 210 }, { x: 86, y: 143 }, { x: 394, y: 143 }],
  },
  targets: {
    rod_shop: shop(rod, rect(434, 66, 476, 116), { x: 400, y: 128 }),
    food_shop: shop(food, rect(171, 172, 215, 232), { x: 248, y: 226 }),
    fish_shop: shop(fish, rect(265, 194, 322, 232), { x: 364, y: 228 }),
    // gốc cây và ghế đá là một chỗ nghỉ (Q80)
    tree: { hits: [rect(0, 46, 50, 133), rect(8, 145, 40, 157)], stand: { x: 46, y: 150 } },
    bus_stop: { hits: [busAtEco], stand: { x: 56, y: 218 }, label: busLabel(24, 165) },
  },
  npcs: [rod, food, fish],
  props: [
    { id: 'cart', x: 178, y: 231 },
    { id: 'stall', x: 278, y: 230 },
  ],
  lake: {
    pond: { ...rect(98, 84, 382, 196), r: 26 },
    bridge: rect(84, 131, 396, 152),
    spots: {
      left: { areas: [rect(78, 100, 88, 122), rect(78, 172, 88, 190)], face: 'right', float: { x: 58, y: 1 } },
      right: { areas: [rect(392, 100, 402, 122), rect(392, 172, 402, 190)], face: 'left', float: { x: 58, y: 1 } },
      bridge: { areas: [rect(89, 136, 391, 150)], face: null, float: { x: 46, y: 33 } },
    },
    hint: 'shore_or_bridge',
  },
};

/** Hồ Mũi Đá: mũi đá nhô ra hồ lớn, câu được ở cả ba mép. */
const [capeRod, capeFood, capeFish] = [npc('rod_shop', 408, 216), npc('food_shop', 154, 232), npc('fish_shop', 362, 232)];
const cape: Scene = {
  spawn: { x: 60, y: 226 },
  walk: {
    kind: 'rects',
    regions: { front: rect(14, 206, 466, 236), cape: rect(186, 104, 294, 210) },
    links: [196, 218, 240, 262, 284].map((x) => ({ x, y: 208 })),
  },
  targets: {
    rod_shop: shop(capeRod, rect(420, 160, 472, 208), { x: 388, y: 220 }),
    food_shop: shop(capeFood, rect(98, 174, 142, 232), { x: 178, y: 230 }),
    fish_shop: shop(capeFish, rect(296, 198, 344, 232), { x: 384, y: 230 }),
    tree: { hits: [rect(44, 104, 92, 204)], stand: { x: 80, y: 210 } },
    bus_stop: { hits: [rect(0, 170, 48, 234)], stand: { x: 56, y: 230 }, label: busLabel(24, 177) },
  },
  npcs: [capeRod, capeFood, capeFish],
  props: [],
  lake: {
    pond: { ...rect(0, 75, 480, 210), r: 0 },
    spots: {
      left: { areas: [rect(186, 104, 200, 198)], face: 'left', float: { x: 59, y: 4 } },
      right: { areas: [rect(280, 104, 294, 198)], face: 'right', float: { x: 59, y: 4 } },
      tip: { areas: [rect(200, 104, 280, 116)], face: null, float: { x: 42, y: -13 } },
    },
    hint: 'cape',
  },
};

/** Hồ Tròn: đi và câu được khắp vòng quanh. Hai quầy ở hai góc dưới, chừa trống mép hồ phía trước. */
const shore: Ellipse = { x: 240, y: 146, rx: 143, ry: 58 };
const [roundRod, roundFood, roundFish] = [npc('rod_shop', 424, 116), npc('food_shop', 112, 232), npc('fish_shop', 406, 232)];
const round: Scene = {
  spawn: { x: 60, y: 222 },
  walk: { kind: 'ring', area: rect(52, 80, 428, 236), shore },
  targets: {
    rod_shop: shop(roundRod, rect(434, 66, 476, 116), { x: 400, y: 128 }),
    food_shop: shop(roundFood, rect(58, 172, 100, 232), { x: 136, y: 230 }),
    fish_shop: shop(roundFish, rect(340, 198, 390, 232), { x: 382, y: 234 }),
    tree: { hits: [rect(0, 46, 50, 133), rect(8, 145, 40, 157)], stand: { x: 58, y: 150 } },
    bus_stop: { hits: [rect(0, 178, 48, 234)], stand: { x: 56, y: 218 }, label: busLabel(24, 165) },
  },
  npcs: [roundRod, roundFood, roundFish],
  props: [],
  lake: {
    // mặt nước nằm trong bờ đi được một khoảng
    pond: { ...rect(112, 98, 368, 194), r: 48 },
    spots: { ring: { band: 1.09, face: null } },
    hint: 'shore',
  },
};

export const SCENES: Record<SceneId, Scene> = { village, lake_eco: eco, lake_deep: cape, lake_moon: round };

export const sceneName = (id: SceneId): string => (id === 'village' ? 'Phố' : LAKES.find((l) => l.id === id)!.name);
/** Cảnh được vẽ ở cỡ này rồi phóng 2 lần lên khung 960x480. */
export const SCENE_WIDTH = 480;
export const SCENE_HEIGHT = 240;
