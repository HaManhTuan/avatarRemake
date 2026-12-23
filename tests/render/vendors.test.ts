import { expect, test } from 'vitest';
import { flowerBox, layoutOf } from '../../src/art/layout.ts';
import { type Rect, SCENES } from '../../src/core/data/scenes.ts';
import type { Point } from '../../src/core/types.ts';
import { castFrom, fishingSpotAt, inWater, nearSpot, resolveClick, walkable } from '../../src/core/world.ts';
import { npcTurn, scaleAt } from '../../src/render/motion.ts';

// Hệ 480x240. Chỗ người bán chiếm trên màn hình: thân cao tới hết tên, và quầy hàng.
const FLOAT = 7;
const RIPPLE = 14;
const far = (r: Rect, p: Point) => Math.hypot(Math.max(r.x0 - p.x, 0, p.x - r.x1), Math.max(r.y0 - p.y, 0, p.y - r.y1));

const overlap = (a: Rect, b: Rect) => Math.min(Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

function vendorBoxes(id: 'lake_eco' | 'lake_deep' | 'lake_moon'): [string, Rect][] {
  const { cart, stall } = layoutOf(SCENES[id]);
  return [
    ...SCENES[id].npcs.map(({ name, x, y }): [string, Rect] => [name, { x0: x - 16, x1: x + 16, y0: y - 64 * scaleAt(y) - 6, y1: y }]),
    ['xe hàng rong', { x0: cart!.x / 2 - 7, x1: cart!.x / 2 + 40, y0: cart!.y / 2 - 62, y1: cart!.y / 2 }],
    ['quầy cá', { x0: stall!.x / 2 - 4, x1: stall!.x / 2 + 48, y0: stall!.y / 2 - 34, y1: stall!.y / 2 }],
  ];
}

const half = ({ x0, y0, x1, y1 }: Rect): Rect => ({ x0: x0 / 2, y0: y0 / 2, x1: x1 / 2, y1: y1 / 2 });
const flowers = (id: 'lake_eco' | 'lake_deep' | 'lake_moon') => layoutOf(SCENES[id]).flowers!.map((f): [string, Rect] => [f.kind === 'lotus' ? 'hoa sen' : 'hoa súng', half(flowerBox(f))]);

test.each(['lake_eco', 'lake_deep', 'lake_moon'] as const)('TC-T27.11 (AC-FR34.2): %s có cả hoa súng và hoa sen, gốc và lá đều nằm trong nước', (id) => {
  const all = flowers(id);
  expect(new Set(all.map(([kind]) => kind))).toEqual(new Set(['hoa súng', 'hoa sen']));
  for (const [kind, { x0, x1, y1 }] of all) for (const x of [x0, x1]) expect(inWater(SCENES[id], { x, y: y1 }), `${kind} ${x}, ${y1}`).toBe(true);
});

test.each(['lake_eco', 'lake_deep', 'lake_moon'] as const)('TC-T27.8 (AC-FR5.10): %s, đứng chỗ nào thì phao và gợn sóng cũng không đè lên người bán, quầy hay hoa', (id) => {
  const scene = SCENES[id];
  const bad = new Set<string>();
  const blocked = [...vendorBoxes(id), ...flowers(id)];
  for (let x = 0; x <= 480; x += 2)
    for (let y = 80; y <= 240; y += 2) {
      const at = { x, y };
      if (!walkable(scene, at)) continue;
      const onSpot = fishingSpotAt(scene, at) !== null;
      const marks: [string, Point, number][] = onSpot
        ? (['left', 'right'] as const).map((f) => ['phao', castFrom(scene, at, f).float, FLOAT])
        : [['gợn sóng', nearSpot(scene, at).water, RIPPLE]];
      for (const [what, p, r] of marks) for (const [who, box] of blocked) if (far(box, p) < r) bad.add(`${what} đè ${who}`);
    }
  expect([...bad]).toEqual([]);
});

test.each(['lake_eco', 'lake_deep', 'lake_moon'] as const)('%s: ba người bán không che nhau', (id) => {
  const people = vendorBoxes(id).slice(0, 3);
  people.forEach(([a, p], i) => {
    // tên của người đứng dưới được chạm mũi giày người đứng trên
    for (const [b, q] of people.slice(i + 1)) expect(overlap(p, q), `${a} và ${b}`).toBeLessThanOrEqual(4);
  });
});

test.each(['lake_eco', 'lake_deep', 'lake_moon'] as const)('%s: vừa tới nơi và lúc mua bán thì không bị xe hàng hay quầy che', (id) => {
  const scene = SCENES[id];
  const goods = vendorBoxes(id).slice(3);
  for (const [what, p] of [['spawn', scene.spawn], ...Object.entries(scene.targets).map(([k, t]) => [k, t.stand])] as [string, Point][])
    for (const [who, box] of goods) {
      const covered = p.y < box.y1 && Math.min(p.x + 12, box.x1) - Math.max(p.x - 12, box.x0) > 6 && p.y > box.y0;
      expect(covered, `${who} che ${what}`).toBe(false);
    }
  expect(resolveClick(scene, scene.spawn).target).toBeNull();
});

test('người bán quay mặt về phía khách; Cô Hàng Rong và Thương Lái ở Hồ Mũi Đá thì quay ra trước', () => {
  for (const id of ['lake_eco', 'lake_deep', 'lake_moon'] as const)
    for (const n of SCENES[id].npcs) {
      const front = id === 'lake_deep' && n.id !== 'rod_shop';
      expect(npcTurn(SCENES[id], n.id), `${id} ${n.name}`).toBe(front ? 0 : Math.sign(SCENES[id].targets[n.id]!.stand.x - n.x));
    }
});

test.each(['lake_eco', 'lake_deep', 'lake_moon'] as const)('%s: đứng mua bán thì cách người bán đủ xa để không che mặt nhau', (id) => {
  const { npcs, targets } = SCENES[id];
  for (const n of npcs) expect(Math.abs(targets[n.id]!.stand.x - n.x), n.name).toBeGreaterThanOrEqual(26);
});

test('AC-FR34.4, AC-FR34.5: người ở vỉa hè nằm ngoài mọi vùng click, người đợi xe nằm trong vùng của bến', () => {
  const { village } = SCENES;
  const [waiting, strolling] = village.passersby!;
  const middle = ({ x, y }: Point) => ({ x, y: y - 28 });
  expect(resolveClick(village, middle(waiting!)).target).toBe('bus_stop');
  for (let dx = -12; dx <= 12; dx += 4) for (let up = 0; up <= 56; up += 4) expect(resolveClick(village, { x: strolling!.x + dx, y: strolling!.y - up }).target).toBeNull();
  for (const p of village.passersby!) for (const at of [village.spawn, ...Object.values(village.targets).map((t) => t.stand)]) expect(Math.abs(p.x - at.x), `${p.id} ${at.x}`).toBeGreaterThanOrEqual(26);
});

test.each(['lake_eco', 'lake_deep', 'lake_moon'] as const)('%s: đang câu thì không bị người bán che', (id) => {
  const scene = SCENES[id];
  const bad = new Set<string>();
  for (let x = 0; x <= 480; x += 2)
    for (let y = 80; y <= 240; y += 2) {
      if (!walkable(scene, { x, y }) || fishingSpotAt(scene, { x, y }) === null) continue;
      const me = { x0: x - 10, x1: x + 10, y0: y - 56 * scaleAt(y), y1: y };
      for (const n of scene.npcs)
        if (n.y > y && overlap(me, { x0: n.x - 12, x1: n.x + 12, y0: n.y - 56 * scaleAt(n.y), y1: n.y }) > 2) bad.add(n.name);
    }
  expect([...bad]).toEqual([]);
});
