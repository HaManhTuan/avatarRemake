import type { Ellipse, Rect, Scene, SpotId, Walk } from './data/scenes.ts';
import type { Clock } from './clock.ts';
import type { Facing, Point, TargetId } from './types.ts';

/** Đơn vị mỗi giây trong hệ 480x240. */
export const MAX_SPEED = 82;
/** Tăng tốc, giảm tốc và tốc độ lúc dừng chân, như mẫu đã duyệt. */
const [ACCEL, DECEL, END_SPEED] = [330, 180, 14];

export interface Destination {
  to: Point;
  target: TargetId | null;
}

const inside = (r: Rect, p: Point): boolean => p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1;
const clamp = (r: Rect, p: Point): Point => ({ x: Math.min(Math.max(p.x, r.x0), r.x1), y: Math.min(Math.max(p.y, r.y0), r.y1) });
const distance = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);
export const lengthOf = (path: Point[]): number => path.reduce((sum, p, i) => sum + (i ? distance(path[i - 1]!, p) : 0), 0);

type Rects = Extract<Walk, { kind: 'rects' }>;
type Ring = Extract<Walk, { kind: 'ring' }>;

/** Khoảng cách tới tâm hồ, tính theo bán kính bờ: dưới 1 là đã xuống nước. */
const depth = (e: Ellipse, p: Point) => Math.hypot((p.x - e.x) / e.rx, (p.y - e.y) / e.ry);
const angle = (e: Ellipse, p: Point) => Math.atan2((p.y - e.y) / e.ry, (p.x - e.x) / e.rx);
/** Điểm trên bờ, nhích ra ngoài một chút để sai số không đẩy xuống nước. */
const onShore = (e: Ellipse, a: number): Point => ({ x: e.x + Math.cos(a) * e.rx * 1.002, y: e.y + Math.sin(a) * e.ry * 1.002 });
const DRY = 0.985;

export function walkable(scene: Scene, p: Point): boolean {
  const w = scene.walk;
  return w.kind === 'rects' ? Object.values(w.regions).some((r) => inside(r, p)) : inside(w.area, p) && depth(w.shore, p) >= DRY;
}

/** Đổi điểm click thành chỗ sẽ tới. Click mặt nước thì tới bờ gần nhất, không lên cầu (AC-FR3.3). */
export function resolveClick(scene: Scene, click: Point): Destination {
  for (const [id, t] of Object.entries(scene.targets)) if (t.hits.some((r) => inside(r, click))) return { to: t.stand, target: id as TargetId };
  const w = scene.walk;
  if (w.kind === 'ring') {
    const p = clamp(w.area, click);
    return { to: depth(w.shore, p) < 1.002 ? onShore(w.shore, angle(w.shore, p)) : p, target: null };
  }
  const { bridge, ...banks } = w.regions;
  if (bridge && inside(scene.lake!.bridge!, click)) return { to: clamp(bridge, click), target: null };
  const [to] = Object.values(banks)
    .map((r) => clamp(r, click))
    .sort((a, b) => distance(a, click) - distance(b, click));
  return { to: to!, target: null };
}

/** Đường ngắn nhất qua các điểm nối. Vùng là hình chữ nhật nên hai điểm chung vùng luôn đi thẳng được. */
function viaLinks({ regions, links }: Rects, from: Point, to: Point): Point[] {
  const connected = (a: Point, b: Point) => Object.values(regions).some((r) => inside(r, a) && inside(r, b));
  let best: Point[] | null = null;
  const visit = (path: Point[], rest: Point[]) => {
    const here = path.at(-1)!;
    if (connected(here, to)) {
      const full = [...path, to];
      if (!best || lengthOf(full) < lengthOf(best)) best = full;
      return;
    }
    for (const link of rest) if (connected(here, link)) visit([...path, link], rest.filter((l) => l !== link));
  };
  visit([from], links);
  if (!best) throw new Error(`Không có đường từ ${from.x},${from.y} tới ${to.x},${to.y}`);
  return best;
}

/** Đi thẳng nếu không cắt mặt nước, cắt thì men theo bờ về phía cung ngắn hơn. */
function aroundWater({ shore }: Ring, from: Point, to: Point): Point[] {
  const clear = (a: Point, b: Point) => {
    const steps = Math.max(1, Math.ceil(distance(a, b)));
    for (let i = 0; i <= steps; i++) if (depth(shore, { x: a.x + ((b.x - a.x) * i) / steps, y: a.y + ((b.y - a.y) * i) / steps }) < DRY) return false;
    return true;
  };
  if (clear(from, to)) return [from, to];
  const start = angle(shore, from);
  let turn = angle(shore, to) - start;
  if (turn > Math.PI) turn -= Math.PI * 2;
  if (turn < -Math.PI) turn += Math.PI * 2;
  const steps = Math.ceil(Math.abs(turn) / 0.12);
  const all = [from, ...Array.from({ length: steps + 1 }, (_, i) => onShore(shore, start + (turn * i) / steps)), to];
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

export const findPath = (scene: Scene, from: Point, to: Point): Point[] => (scene.walk.kind === 'rects' ? viaLinks(scene.walk, from, to) : aroundWater(scene.walk, from, to));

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

/** Một đoạn chuyển động đều gia tốc. */
interface Phase {
  seconds: number;
  speed: number;
  accel: number;
}

/** Cách đi hết `length` đơn vị khi đang có tốc độ `v0`: tăng tốc, đi đều, chậm lại. Tính theo giờ nên không phụ thuộc số khung hình. */
function profile(length: number, v0: number): Phase[] {
  if (length <= 0) return [];
  const peak = Math.min(MAX_SPEED, Math.sqrt((2 * ACCEL * DECEL * length + DECEL * v0 ** 2 + ACCEL * END_SPEED ** 2) / (ACCEL + DECEL)));
  if (peak >= v0 && peak >= END_SPEED) {
    const cruise = length - (peak ** 2 - v0 ** 2) / (2 * ACCEL) - (peak ** 2 - END_SPEED ** 2) / (2 * DECEL);
    return [
      { seconds: (peak - v0) / ACCEL, speed: v0, accel: ACCEL },
      { seconds: Math.max(0, cruise) / peak, speed: peak, accel: 0 },
      { seconds: (peak - END_SPEED) / DECEL, speed: peak, accel: -DECEL },
    ];
  }
  // đường quá ngắn: hoặc chỉ kịp chậm lại, hoặc chỉ kịp tăng tốc
  if (v0 > END_SPEED) return [{ seconds: (2 * length) / (v0 + END_SPEED), speed: v0, accel: -(v0 ** 2 - END_SPEED ** 2) / (2 * length) }];
  return [{ seconds: (Math.sqrt(v0 ** 2 + 2 * ACCEL * length) - v0) / ACCEL, speed: v0, accel: ACCEL }];
}

function progress(phases: Phase[], t: number): { gone: number; speed: number } {
  let gone = 0;
  for (const p of phases) {
    const dt = Math.min(t, p.seconds);
    gone += p.speed * dt + (p.accel * dt ** 2) / 2;
    if (t < p.seconds) return { gone, speed: p.speed + p.accel * dt };
    t -= p.seconds;
  }
  return { gone, speed: 0 };
}

/** Chỗ câu mà nhân vật đang đứng (BR6). */
export function fishingSpotAt(scene: Scene, at: Point): SpotId | null {
  const w = scene.walk;
  const found = Object.entries(scene.lake?.spots ?? {}).find(([, s]) =>
    'areas' in s ? s.areas.some((r) => inside(r, at)) : w.kind === 'ring' && walkable(scene, at) && depth(w.shore, at) <= s.band,
  );
  return found ? (found[0] as SpotId) : null;
}

/** Điểm nằm trong mặt nước nhìn thấy, ngoài hình cầu và ngoài đất đi được. */
export function inWater(scene: Scene, p: Point): boolean {
  const { pond, bridge } = scene.lake!;
  const round = Math.hypot(Math.max(pond.x0 + pond.r - p.x, 0, p.x - pond.x1 + pond.r), Math.max(pond.y0 + pond.r - p.y, 0, p.y - pond.y1 + pond.r)) <= pond.r;
  return inside(pond, p) && round && !(bridge && inside(bridge, p)) && !walkable(scene, p);
}

/** Hướng quay và chỗ phao rơi khi quăng. Chỉ gọi khi `at` là chỗ câu. */
export function castFrom(scene: Scene, at: Point, facing: Facing): { facing: Facing; float: Point } {
  const id = fishingSpotAt(scene, at)!;
  const spot = scene.lake!.spots[id]!;
  const to = (face: Facing, dx: number, dy: number) => ({ facing: face, float: { x: at.x + (face === 'left' ? -dx : dx), y: at.y + dy } });
  if ('band' in spot) {
    // hồ tròn: phao rơi về phía tâm, lệch đủ xa sang bên để không đè lên người
    const { shore } = scene.walk as Ring;
    const [dx, dy] = [shore.x - at.x, shore.y - at.y];
    const k = Math.min(0.75, 60 / Math.hypot(dx, dy * 1.6));
    return to(dx < 0 ? 'left' : 'right', Math.max(55, Math.abs(dx) * k), dy * k);
  }
  const dy = Math.min(spot.float.y, (spot.floatMaxY ?? Infinity) - at.y);
  const ahead = to(spot.face ?? facing, spot.float.x, dy);
  // hai phía đều có nước thì giữ hướng, trừ khi phao sẽ rơi ra ngoài
  return inWater(scene, ahead.float) ? ahead : to(ahead.facing === 'left' ? 'right' : 'left', spot.float.x, dy);
}

/** Cách mép nước chừng này để gợn sóng qua khỏi hàng đá viền bờ. */
const RIPPLE_IN = 22;
/** Click cách gợn sóng chừng này là chọn nó. */
const RIPPLE_HIT = 14;

/** Giữa một dải chỗ câu: gợn sóng đứng yên một chỗ, không trôi theo nhân vật. */
const middle = ({ x0, y0, x1, y1 }: Rect): Point => ({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 });

/** Chỗ câu gần `at` nhất: `stand` là chỗ đứng, `water` là chỗ trên mặt nước cạnh đó để gợi ý. */
export function nearSpot(scene: Scene, at: Point): { stand: Point; water: Point } {
  const w = scene.walk;
  // cầu không tính: click mặt nước cạnh cầu không đưa lên cầu (AC-FR3.3)
  const spots = Object.entries(scene.lake!.spots).filter(([id]) => id !== 'bridge');
  const stands = spots.map(([, spot]) => spot).map((spot): Point => {
    if (!('band' in spot)) return spot.areas.map(middle).sort((a, b) => distance(a, at) - distance(b, at))[0]!;
    const { shore } = w as Ring;
    const a = angle(shore, at);
    const k = (1 + spot.band) / 2;
    return { x: shore.x + Math.cos(a) * shore.rx * k, y: shore.y + Math.sin(a) * shore.ry * k };
  });
  const from = stands.sort((a, b) => distance(a, at) - distance(b, at))[0]!;
  // đi từ chỗ đứng về phía phao sẽ rơi, qua mép nước một đoạn
  const { float } = castFrom(scene, from, 'right');
  const length = distance(from, float);
  const step = (d: number): Point => ({ x: from.x + ((float.x - from.x) * d) / length, y: from.y + ((float.y - from.y) * d) / length });
  let edge = 0;
  while (edge < length && !inWater(scene, step(edge))) edge++;
  return { stand: from, water: step(Math.min(length, edge + RIPPLE_IN)) };
}

export interface Walker {
  /** Đặt vào chỗ xuất phát của một cảnh, quay phải, bỏ đường đang đi. */
  enter(scene: Scene): void;
  scene(): Scene;
  /** Vật có trong cảnh này không. */
  has(target: TargetId): boolean;
  /** Đi tới một điểm click hoặc một vật có trong cảnh; đang đi dở thì đổi hướng từ chỗ hiện tại. */
  go(to: Point | TargetId): void;
  /** Bỏ chuyến đang đi, đứng lại ngay tại chỗ. */
  stop(): void;
  /** Đích vừa tới nếu đã đến giờ, mỗi chuyến chỉ trả một lần; `null` là chưa có gì. */
  arrive(): { target: TargetId | null } | null;
  /** Vị trí và hướng ngay lúc này, kể cả khi đang đi giữa đường. */
  now(): { at: Point; facing: Facing; walking: boolean; speed: number; /** Quãng đường đã đi từ đầu, cộng dồn. */ walked: number };
  /** Quay mặt về phía hoành độ `x`. */
  face(x: number): void;
}

/** Mọi thứ về vị trí nhân vật theo thời gian. Phải `enter` một cảnh trước khi dùng. */
export function createWalker(clock: Pick<Clock, 'mono'>): Walker {
  let scene: Scene;
  let at: Point;
  let facing: Facing = 'right';
  let walk: { path: Point[]; phases: Phase[]; since: number; arrivesAt: number; target: TargetId | null } | null = null;
  let walked = 0;

  function now() {
    if (!walk) return { at, facing, walking: false, speed: 0, walked };
    const t = (clock.mono() - walk.since) / 1000;
    const arrived = clock.mono() >= walk.arrivesAt;
    const { gone, speed } = arrived ? { gone: lengthOf(walk.path), speed: 0 } : progress(walk.phases, t);
    const here = alongPath(walk.path, gone);
    return { at: here.at, facing: here.facing ?? facing, walking: true, speed, walked: walked + gone };
  }

  return {
    now,
    enter(next) {
      walked = now().walked;
      scene = next;
      at = next.spawn;
      facing = 'right';
      walk = null;
    },
    scene: () => scene,
    has: (target) => !!scene.targets[target],
    go(to) {
      const here = now();
      ({ at, facing, walked } = here);
      let dest = typeof to === 'string' ? { to: scene.targets[to]!.stand, target: to } : resolveClick(scene, to);
      // click trúng gợn sóng gợi ý thì đi tới chỗ câu đó
      if (typeof to !== 'string' && !here.walking && dest.target === null && scene.lake && !fishingSpotAt(scene, at)) {
        const near = nearSpot(scene, at);
        if (distance(to, near.water) <= RIPPLE_HIT) dest = { to: near.stand, target: null };
      }
      const path = findPath(scene, at, dest.to);
      const phases = profile(lengthOf(path), here.speed);
      const since = clock.mono();
      walk = { path, phases, since, arrivesAt: since + phases.reduce((sum, p) => sum + p.seconds, 0) * 1000, target: dest.target };
    },
    stop() {
      ({ at, facing, walked } = now());
      walk = null;
    },
    arrive() {
      if (!walk || clock.mono() < walk.arrivesAt) return null;
      ({ at, facing, walked } = now());
      const { target } = walk;
      walk = null;
      return { target };
    },
    face(x) {
      facing = x < at.x ? 'left' : 'right';
    },
  };
}
