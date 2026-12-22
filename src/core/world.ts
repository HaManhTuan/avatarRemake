import type { Rect, Scene, SpotId } from './data/scenes.ts';
import type { Clock } from './clock.ts';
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

export interface Walker {
  /** Đặt vào chỗ xuất phát của một cảnh, quay phải, bỏ đường đang đi. */
  enter(scene: Scene): void;
  scene(): Scene;
  /** Vật có trong cảnh này không. */
  has(target: TargetId): boolean;
  /** Đi tới một điểm click hoặc một vật có trong cảnh; đang đi dở thì đổi hướng từ chỗ hiện tại. */
  go(to: Point | TargetId): void;
  /** Đích vừa tới nếu đã đến giờ, mỗi chuyến chỉ trả một lần; `null` là chưa có gì. */
  arrive(): { target: TargetId | null } | null;
  /** Vị trí và hướng ngay lúc này, kể cả khi đang đi giữa đường. */
  now(): { at: Point; facing: Facing; walking: boolean };
  /** Quay mặt về phía hoành độ `x`. */
  face(x: number): void;
}

/** Mọi thứ về vị trí nhân vật theo thời gian. Phải `enter` một cảnh trước khi dùng. */
export function createWalker(clock: Pick<Clock, 'mono'>): Walker {
  let scene: Scene;
  let at: Point;
  let facing: Facing = 'right';
  let walk: { path: Point[]; since: number; arrivesAt: number; target: TargetId | null } | null = null;

  function now() {
    if (!walk) return { at, facing, walking: false };
    const here = alongPath(walk.path, ((clock.mono() - walk.since) / 1000) * SPEED);
    return { at: here.at, facing: here.facing ?? facing, walking: true };
  }

  return {
    now,
    enter(next) {
      scene = next;
      at = next.spawn;
      facing = 'right';
      walk = null;
    },
    scene: () => scene,
    has: (target) => !!scene.targets[target],
    go(to) {
      const dest = typeof to === 'string' ? { to: scene.targets[to]!.stand, target: to } : resolveClick(scene, to);
      ({ at, facing } = now());
      const path = findPath(scene, at, dest.to);
      const since = clock.mono();
      walk = { path, since, arrivesAt: since + (lengthOf(path) / SPEED) * 1000, target: dest.target };
    },
    arrive() {
      if (!walk || clock.mono() < walk.arrivesAt) return null;
      ({ at, facing } = now());
      const { target } = walk;
      walk = null;
      return { target };
    },
    face(x) {
      facing = x < at.x ? 'left' : 'right';
    },
  };
}
