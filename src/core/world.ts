import type { Rect, Scene, SpotId } from './data/scenes.ts';
import type { Facing, Point, TargetId } from './types.ts';

/** Đơn vị mỗi giây trong hệ 480x240. */
export const SPEED = 120;

export interface Destination {
  to: Point;
  target: TargetId | null;
}

const inside = (r: Rect, p: Point): boolean => p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1;
const clamp = (r: Rect, p: Point): Point => ({ x: Math.min(Math.max(p.x, r.x0), r.x1), y: Math.min(Math.max(p.y, r.y0), r.y1) });
const distance = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);
export const lengthOf = (path: Point[]): number => path.reduce((sum, p, i) => sum + (i ? distance(path[i - 1]!, p) : 0), 0);

/** Đổi điểm click thành chỗ sẽ tới. Click mặt nước thì tới bờ gần nhất, không lên cầu (AC-FR3.3). */
export function resolveClick(scene: Scene, click: Point): Destination {
  for (const [id, t] of Object.entries(scene.targets)) if (t.hits.some((r) => inside(r, click))) return { to: t.stand, target: id as TargetId };
  const { bridge, ...banks } = scene.regions;
  if (bridge && inside(scene.lake!.bridge, click)) return { to: clamp(bridge, click), target: null };
  const [to] = Object.values(banks)
    .map((r) => clamp(r, click))
    .sort((a, b) => distance(a, click) - distance(b, click));
  return { to: to!, target: null };
}

/** Đường ngắn nhất qua các điểm nối. Vùng là hình chữ nhật nên hai điểm chung vùng luôn đi thẳng được. */
export function findPath(scene: Scene, from: Point, to: Point): Point[] {
  const connected = (a: Point, b: Point) => Object.values(scene.regions).some((r) => inside(r, a) && inside(r, b));
  let best: Point[] | null = null;
  const visit = (path: Point[], links: Point[]) => {
    const here = path.at(-1)!;
    if (connected(here, to)) {
      const full = [...path, to];
      if (!best || lengthOf(full) < lengthOf(best)) best = full;
      return;
    }
    for (const link of links) if (connected(here, link)) visit([...path, link], links.filter((l) => l !== link));
  };
  visit([from], scene.links);
  if (!best) throw new Error(`Không có đường từ ${from.x},${from.y} tới ${to.x},${to.y}`);
  return best;
}

/** Vị trí sau khi đi được `gone` đơn vị; `facing` là `null` khi đoạn đường thẳng đứng. */
export function alongPath(path: Point[], gone: number): { at: Point; facing: Facing | null } {
  let at = path[0]!;
  let facing: Facing | null = null;
  for (const next of path.slice(1)) {
    const step = distance(at, next);
    if (next.x !== at.x) facing = next.x < at.x ? 'left' : 'right';
    if (gone < step) return { at: { x: at.x + ((next.x - at.x) * gone) / step, y: at.y + ((next.y - at.y) * gone) / step }, facing };
    gone -= step;
    at = next;
  }
  return { at, facing };
}

/** Chỗ câu mà nhân vật đang đứng (BR6). */
export function fishingSpotAt(scene: Scene, at: Point): SpotId | null {
  const found = Object.entries(scene.lake?.spots ?? {}).find(([, s]) => s.areas.some((r) => inside(r, at)));
  return found ? (found[0] as SpotId) : null;
}
