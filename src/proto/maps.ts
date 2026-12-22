// Sơ đồ 4 cảnh mẫu, theo hệ 480x240 của core.
import { type Rect, type Scene, SCENES } from '../core/data/scenes.ts';
import type { NpcId, Point } from '../core/types.ts';
import { type Destination, findPath, resolveClick } from '../core/world.ts';
import { clamp } from './brush.ts';

const rect = (x0: number, y0: number, x1: number, y1: number): Rect => ({ x0, y0, x1, y1 });
const body = ({ x, y }: Point) => rect(x - 14, y - 50, x + 14, y + 2);

/** Phao cách bàn chân bao xa (điểm ảnh khung 960x480), và hướng quay mặt. */
export interface Cast {
  float: Point;
  face: number;
}
export interface MapDef {
  spawn: Point;
  resolve(click: Point): Destination;
  path(from: Point, to: Point): Point[];
  /** `null` khi không đứng ở chỗ câu. */
  cast(at: Point, face: number): Cast | null;
  npcs: { id: NpcId; name: string; x: number; y: number }[];
}
const fromScene = (s: Scene, cast: MapDef['cast'] = () => null): MapDef => ({
  spawn: s.spawn,
  resolve: (click) => resolveClick(s, click),
  path: (from, to) => findPath(s, from, to),
  cast,
  npcs: s.npcs,
});

export const TOWN = fromScene({
  spawn: { x: 240, y: 192 },
  regions: { ground: rect(14, 170, 466, 213), front: rect(206, 118, 268, 175) },
  links: [{ x: 238, y: 172 }],
  targets: {
    gate_lake_eco: { hits: [rect(76, 128, 196, 200)], stand: { x: 136, y: 209 } },
    quest_board: { hits: [rect(362, 168, 412, 212)], stand: { x: 348, y: 211 } },
    rod_shop: { hits: [rect(318, 50, 446, 158)], stand: { x: 330, y: 172 } },
  },
  npcs: [],
  props: [],
});

/** Hồ 1: ao chữ nhật có cầu, dùng đúng sơ đồ thật của game. */
export const BRIDGE = fromScene(SCENES.lake_eco, ({ x, y }, face) => {
  if (y > 135 && y < 151 && x > 89 && x < 391) return { float: { x: 92, y: 66 }, face };
  if ((y >= 100 && y <= 122) || (y >= 172 && y <= 190)) {
    if (x >= 78 && x <= 90) return { float: { x: 116, y: 2 }, face: 1 };
    if (x >= 390 && x <= 402) return { float: { x: 116, y: 2 }, face: -1 };
  }
  return null;
});

/** Hồ 2: mũi đất nhô ra hồ lớn, câu được ở cả ba mép. */
export const CAPE_LAND = { left: 186, right: 294, top: 104 };
const capeNpcs = [
  { id: 'rod_shop' as const, name: 'Lão Ngư', x: 408, y: 216 },
  { id: 'food_shop' as const, name: 'Cô Hàng Rong', x: 154, y: 232 },
  { id: 'fish_shop' as const, name: 'Thương Lái', x: 362, y: 232 },
];
export const CAPE = fromScene(
  {
    spawn: { x: 60, y: 226 },
    regions: { front: rect(14, 206, 466, 236), left: rect(CAPE_LAND.left, CAPE_LAND.top, CAPE_LAND.right, 210) },
    links: [196, 218, 240, 262, 284].map((x) => ({ x, y: 208 })),
    targets: {
      rod_shop: { hits: [body(capeNpcs[0]!), rect(420, 160, 472, 208)], stand: { x: 388, y: 220 } },
      food_shop: { hits: [body(capeNpcs[1]!), rect(98, 174, 142, 232)], stand: { x: 178, y: 230 } },
      fish_shop: { hits: [body(capeNpcs[2]!), rect(296, 198, 344, 232)], stand: { x: 384, y: 230 } },
      tree: { hits: [rect(44, 104, 92, 204)], stand: { x: 80, y: 210 } },
      gate_village: { hits: [rect(0, 170, 48, 234)], stand: { x: 56, y: 230 } },
    },
    npcs: capeNpcs,
    props: [],
  },
  ({ x, y }, face) => {
    if (y > 198) return null;
    if (x <= CAPE_LAND.left + 14) return { float: { x: 118, y: 8 }, face: -1 };
    if (x >= CAPE_LAND.right - 14) return { float: { x: 118, y: 8 }, face: 1 };
    return y <= CAPE_LAND.top + 12 ? { float: { x: 84, y: -26 }, face } : null;
  },
);

/** Hồ 3: hồ tròn, đi và câu được khắp vòng quanh. */
export const ROUND_LAKE = { x: 240, y: 146, rx: 128, ry: 48 };
const EDGE = { rx: ROUND_LAKE.rx + 15, ry: ROUND_LAKE.ry + 10 };
const AREA = rect(52, 80, 428, 236);
const onEdge = (a: number, k = 1.002): Point => ({ x: ROUND_LAKE.x + Math.cos(a) * EDGE.rx * k, y: ROUND_LAKE.y + Math.sin(a) * EDGE.ry * k });
const angle = (p: Point) => Math.atan2((p.y - ROUND_LAKE.y) / EDGE.ry, (p.x - ROUND_LAKE.x) / EDGE.rx);
const depth = (p: Point) => Math.hypot((p.x - ROUND_LAKE.x) / EDGE.rx, (p.y - ROUND_LAKE.y) / EDGE.ry);
/** Đoạn thẳng không cắt mặt nước. */
function clear(a: Point, b: Point): boolean {
  for (let i = 0; i <= 40; i++) if (depth({ x: a.x + ((b.x - a.x) * i) / 40, y: a.y + ((b.y - a.y) * i) / 40 }) < 0.985) return false;
  return true;
}
function around(from: Point, to: Point): Point[] {
  if (clear(from, to)) return [from, to];
  let turn = angle(to) - angle(from);
  if (turn > Math.PI) turn -= Math.PI * 2;
  if (turn < -Math.PI) turn += Math.PI * 2;
  const steps = Math.ceil(Math.abs(turn) / 0.12);
  const all = [from, ...Array.from({ length: steps + 1 }, (_, i) => onEdge(angle(from) + (turn * i) / steps)), to];
  // bỏ các điểm giữa khi đi thẳng được
  const path = [from];
  for (let i = 0; i < all.length - 1; ) {
    let j = all.length - 1;
    while (j > i + 1 && !clear(all[i]!, all[j]!)) j--;
    path.push(all[j]!);
    i = j;
  }
  return path;
}
const eco = SCENES.lake_eco;
/** Hai quầy nằm ở hai góc dưới, chừa trống mép hồ phía trước cho người câu. */
const roundNpcs = [
  eco.npcs[0]!,
  { id: 'food_shop' as const, name: 'Cô Hàng Rong', x: 112, y: 232 },
  { id: 'fish_shop' as const, name: 'Thương Lái', x: 406, y: 232 },
];
const roundScene: Scene = {
  ...eco,
  targets: {
    ...eco.targets,
    food_shop: { hits: [body(roundNpcs[1]!), rect(58, 172, 100, 232)], stand: { x: 136, y: 230 } },
    fish_shop: { hits: [body(roundNpcs[2]!), rect(340, 198, 390, 232)], stand: { x: 382, y: 234 } },
    tree: { ...eco.targets.tree!, stand: { x: 58, y: 150 } },
  },
};
export const ROUND: MapDef = {
  spawn: { x: 60, y: 222 },
  resolve(click) {
    const hit = resolveClick(roundScene, click);
    if (hit.target) return hit;
    const p = { x: clamp(click.x, AREA.x0, AREA.x1), y: clamp(click.y, AREA.y0, AREA.y1) };
    return { to: depth(p) < 1.002 ? onEdge(angle(p)) : p, target: null };
  },
  path: around,
  cast(at) {
    if (depth(at) > 1.09) return null;
    const face = at.x > ROUND_LAKE.x ? -1 : 1;
    // phao rơi về phía giữa hồ, luôn đủ xa để không đè lên người
    const [dx, dy] = [(ROUND_LAKE.x - at.x) * 2, (ROUND_LAKE.y - at.y) * 2];
    const k = Math.min(0.75, 120 / Math.hypot(dx, dy * 1.6));
    return { float: { x: Math.max(58, Math.abs(dx) * k), y: dy * k }, face };
  },
  npcs: roundNpcs,
};
