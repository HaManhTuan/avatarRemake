import type { SceneId } from '../save.ts';
import type { Facing, NpcId, Point, TargetId } from '../types.ts';
import { LAKES } from './lakes.ts';

export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export type RegionId = 'ground' | 'left' | 'right' | 'front' | 'bridge';
export type SpotId = 'left' | 'right' | 'bridge';
export type PropId = 'cart' | 'stall';

export interface Target {
  /** Click trúng một trong các vùng này là chọn vật. */
  hits: Rect[];
  /** Chỗ nhân vật đứng khi tới nơi. */
  stand: Point;
  /** Tên ghi phía trên vật, đặt theo điểm chân như tên nhân vật. */
  label?: Point & { text: string };
}
export interface Scene {
  spawn: Point;
  /** Vùng đi được, tính theo bàn chân. */
  regions: Partial<Record<RegionId, Rect>>;
  /** Mỗi điểm nối nằm trong cả hai vùng mà nó nối. */
  links: Point[];
  targets: Partial<Record<TargetId, Target>>;
  npcs: (Point & { id: NpcId; name: string })[];
  /** Vật che được nhân vật; `x` là mép trái, `y` là chân. */
  props: (Point & { id: PropId })[];
  /** Chỉ có ở hồ. */
  lake?: {
    pond: Rect & { r: number };
    /** Mặt cầu nhìn thấy trong hình. */
    bridge: Rect;
    tree: Point;
    gate: Rect;
    /** `face` là hướng quay ra ao; trên cầu thì giữ hướng đang quay. */
    spots: Record<SpotId, { areas: Rect[]; face: Facing | null }>;
  };
}

const rect = (x0: number, y0: number, x1: number, y1: number): Rect => ({ x0, y0, x1, y1 });
const body = ({ x, y }: Point) => rect(x - 14, y - 46, x + 14, y + 2);

/** Hệ tọa độ 480x240. Làng dùng hình tạm tới T16. */
const village: Scene = {
  spawn: { x: 240, y: 190 },
  regions: { ground: rect(16, 118, 464, 226) },
  links: [],
  targets: {
    ...Object.fromEntries(
      LAKES.map((lake, i) => {
        const x = 80 + i * 160;
        return [`gate_${lake.id}`, { hits: [rect(x - 44, 18, x + 44, 117)], stand: { x, y: 118 }, label: { x, y: 105, text: lake.name } }];
      }),
    ),
    quest_board: { hits: [rect(140, 78, 180, 124)], stand: { x: 160, y: 132 }, label: { x: 160, y: 122, text: 'Nhiệm vụ' } },
  },
  npcs: [],
  props: [],
};

const [rod, food, fish] = [{ x: 424, y: 116 }, { x: 224, y: 232 }, { x: 340, y: 232 }];
const gate = rect(0, 178, 48, 234);
/** Ba hồ chung một sơ đồ, chỉ khác hình nền. */
const lake: Scene = {
  spawn: { x: 60, y: 216 },
  regions: { left: rect(44, 84, 88, 212), right: rect(392, 84, 436, 212), front: rect(48, 208, 468, 236), bridge: rect(84, 136, 396, 150) },
  links: [{ x: 68, y: 210 }, { x: 412, y: 210 }, { x: 86, y: 143 }, { x: 394, y: 143 }],
  targets: {
    rod_shop: { hits: [body(rod), rect(434, 66, 476, 116)], stand: { x: 400, y: 128 } },
    food_shop: { hits: [body(food), rect(171, 172, 215, 232)], stand: { x: 248, y: 226 } },
    fish_shop: { hits: [body(fish), rect(265, 194, 322, 232)], stand: { x: 364, y: 228 } },
    // gốc cây và ghế đá là một chỗ nghỉ (Q80)
    tree: { hits: [rect(0, 46, 50, 133), rect(8, 145, 40, 157)], stand: { x: 46, y: 150 } },
    gate_village: { hits: [gate], stand: { x: 56, y: 218 } },
  },
  npcs: [
    { id: 'rod_shop', name: 'Lão Ngư', ...rod },
    { id: 'food_shop', name: 'Cô Hàng Rong', ...food },
    { id: 'fish_shop', name: 'Thương Lái', ...fish },
  ],
  props: [
    { id: 'cart', x: 178, y: 231 },
    { id: 'stall', x: 278, y: 230 },
  ],
  lake: {
    pond: { ...rect(98, 84, 382, 196), r: 26 },
    bridge: rect(84, 131, 396, 152),
    tree: { x: 24, y: 132 },
    gate,
    spots: {
      left: { areas: [rect(78, 100, 88, 122), rect(78, 172, 88, 190)], face: 'right' },
      right: { areas: [rect(392, 100, 402, 122), rect(392, 172, 402, 190)], face: 'left' },
      bridge: { areas: [rect(89, 136, 391, 150)], face: null },
    },
  },
};

export const SCENES: Record<SceneId, Scene> = { village, lake_eco: lake, lake_deep: lake, lake_moon: lake };

export const sceneName = (id: SceneId): string => (id === 'village' ? 'Làng' : LAKES.find((l) => l.id === id)!.name);
