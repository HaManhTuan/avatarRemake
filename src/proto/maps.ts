// Sơ đồ của trang mẫu: đọc thẳng `scenes.ts`, chỉ thêm chỗ rơi phao để minh họa.
import { type Scene, SCENES } from '../core/data/scenes.ts';
import type { NpcId, Point } from '../core/types.ts';
import { type Destination, findPath, fishingSpotAt, resolveClick } from '../core/world.ts';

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

export const TOWN = fromScene(SCENES.village);

/** Hồ 1: ao chữ nhật có cầu. */
export const BRIDGE = fromScene(SCENES.lake_eco, ({ x, y }, face) => {
  if (y > 135 && y < 151 && x > 89 && x < 391) return { float: { x: 92, y: 66 }, face };
  if ((y >= 100 && y <= 122) || (y >= 172 && y <= 190)) {
    if (x >= 78 && x <= 90) return { float: { x: 116, y: 2 }, face: 1 };
    if (x >= 390 && x <= 402) return { float: { x: 116, y: 2 }, face: -1 };
  }
  return null;
});

/** Hồ 2: mũi đất nhô ra hồ lớn, câu được ở cả ba mép. */
const capeWalk = SCENES.lake_deep.walk as Extract<Scene['walk'], { kind: 'rects' }>;
const land = capeWalk.regions.cape!;
export const CAPE_LAND = { left: land.x0, right: land.x1, top: land.y0 };
export const CAPE = fromScene(SCENES.lake_deep, ({ x, y }, face) => {
  if (y > 198) return null;
  if (x <= CAPE_LAND.left + 14) return { float: { x: 118, y: 8 }, face: -1 };
  if (x >= CAPE_LAND.right - 14) return { float: { x: 118, y: 8 }, face: 1 };
  return y <= CAPE_LAND.top + 12 ? { float: { x: 84, y: -26 }, face } : null;
});

/** Hồ 3: hồ tròn, đi và câu được khắp vòng quanh. */
const { shore } = SCENES.lake_moon.walk as Extract<Scene['walk'], { kind: 'ring' }>;
export const ROUND_LAKE = { x: shore.x, y: shore.y, rx: shore.rx - 15, ry: shore.ry - 10 };
export const ROUND = fromScene(SCENES.lake_moon, (at) => {
  if (!fishingSpotAt(SCENES.lake_moon, at)) return null;
  const face = at.x > ROUND_LAKE.x ? -1 : 1;
  // phao rơi về phía giữa hồ, luôn đủ xa để không đè lên người
  const [dx, dy] = [(ROUND_LAKE.x - at.x) * 2, (ROUND_LAKE.y - at.y) * 2];
  const k = Math.min(0.75, 120 / Math.hypot(dx, dy * 1.6));
  return { float: { x: Math.max(58, Math.abs(dx) * k), y: dy * k }, face };
});
