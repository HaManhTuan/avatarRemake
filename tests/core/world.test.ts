import { describe, expect, test } from 'vitest';
import { type Scene, SCENES } from '../../src/core/data/scenes.ts';
import type { SceneId } from '../../src/core/save.ts';
import type { Point } from '../../src/core/types.ts';
import { findPath, fishingSpotAt, lengthOf, resolveClick, walkable } from '../../src/core/world.ts';
import { startGame } from '../support/game.ts';

const LAKES = ['lake_eco', 'lake_deep', 'lake_moon'] as const;
const all = Object.entries(SCENES) as [SceneId, Scene][];
const stands = (s: Scene) => Object.values(s.targets).map((t) => t.stand);
const start = (scene: SceneId) => startGame({ scene });
const BRIDGE = { x: 240, y: 143 };
const ROUND = SCENES.lake_moon.walk as Extract<Scene['walk'], { kind: 'ring' }>;
/** 16 điểm sát mép quanh Hồ Tròn. */
const around = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  return { x: ROUND.shore.x + Math.cos(a) * (ROUND.shore.rx + 1), y: ROUND.shore.y + Math.sin(a) * (ROUND.shore.ry + 1) };
});
/** Mọi điểm dọc đường, cách nhau chừng 1 đơn vị. */
function samples(path: Point[]): Point[] {
  return path.slice(1).flatMap((b, i) => {
    const a = path[i]!;
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)));
    return Array.from({ length: n + 1 }, (_, t) => ({ x: a.x + ((b.x - a.x) * t) / n, y: a.y + ((b.y - a.y) * t) / n }));
  });
}

describe('đi lại trong hồ', () => {
  test('TC-T25.1: từ cầu tới Thương Lái, cửa hàng chỉ mở khi đã tới', () => {
    const { game, at, wait, walk } = start('lake_eco');
    walk(BRIDGE);
    expect(at()).toEqual(BRIDGE);
    expect(game.dispatch({ type: 'walkTo', to: SCENES.lake_eco.npcs.find((n) => n.id === 'fish_shop')! })).toEqual({ events: [], persist: false });
    expect(wait(500).events).toEqual([]);
    expect(game.view()).toMatchObject({ phase: 'walking', openPanel: null });
    expect(wait(60_000).events).toEqual([{ type: 'arrived', at: 'fish_shop' }]);
    expect(game.view()).toMatchObject({ phase: 'panelOpen', openPanel: 'fish_shop', player: { facing: 'right', speed: 0 } });
  });

  test('TC-T25.2: đang tới Lão Ngư mà click chỗ khác thì đổi hướng, cửa hàng không mở', () => {
    const { game, at, wait } = start('lake_eco');
    game.dispatch({ type: 'walkTo', to: 'rod_shop' });
    wait(500);
    const ground = { x: 120, y: 226 };
    game.dispatch({ type: 'walkTo', to: ground });
    expect(wait(60_000).events).toEqual([{ type: 'arrived', at: null }]);
    expect(at()).toEqual(ground);
    expect(game.view()).toMatchObject({ phase: 'free', openPanel: null });
  });

  test.each(LAKES)('TC-T25.3: %s, click giữa mặt nước thì tới chỗ đi được', (id) => {
    const s = SCENES[id];
    for (let x = 100; x <= 380; x += 20)
      for (const y of [100, 130, 160, 190]) expect(walkable(s, resolveClick(s, { x, y }).to), `${x},${y}`).toBe(true);
  });

  test('TC-T25.3: click sát cầu thì không lên cầu; click mũi đá và mặt nước đi đúng chỗ', () => {
    const s = SCENES.lake_eco;
    const bridge = s.lake!.bridge!;
    for (let x = 100; x <= 380; x += 10)
      for (const y of [bridge.y0 - 1, bridge.y1 + 1]) {
        const { to } = resolveClick(s, { x, y });
        expect(to.y >= 136 && to.y <= 150 && to.x > 88 && to.x < 392, `${x},${y}`).toBe(false);
        expect(walkable(s, to), `${x},${y}`).toBe(true);
      }
    expect(resolveClick(s, { x: 150, y: 175 }).to).toEqual({ x: 150, y: 208 });
    expect(resolveClick(SCENES.lake_deep, { x: 240, y: 110 }).to).toEqual({ x: 240, y: 110 });
    expect(resolveClick(SCENES.lake_deep, { x: 120, y: 120 }).to).toEqual({ x: 186, y: 120 });
    // Hồ Tròn: điểm trên bờ cùng hướng nhìn từ tâm hồ
    const { to } = resolveClick(SCENES.lake_moon, { x: ROUND.shore.x, y: ROUND.shore.y - 20 });
    expect(to.x).toBeCloseTo(ROUND.shore.x);
    expect(to.y).toBeLessThan(ROUND.shore.y - ROUND.shore.ry);
  });
});

test('TC-T25.10: vào phố đứng giữa phố; vào hồ hoặc F5 trong hồ thì đứng cạnh bến xe', () => {
  const { game, at, walk } = start('village');
  expect(at()).toEqual(SCENES.village.spawn);
  walk('bus_stop');
  game.dispatch({ type: 'enterLake', lakeId: 'lake_eco', pay: 'once' });
  expect(at()).toEqual(SCENES.lake_eco.spawn);
  walk('bus_stop');
  expect(at()).toEqual(SCENES.village.spawn);
  for (const [id, point] of [['lake_eco', BRIDGE], ['lake_deep', { x: 240, y: 108 }], ['lake_moon', around[12]!]] as const) {
    const lake = start(id);
    lake.walk(point);
    const again = startGame({ start: { kind: 'save', save: lake.game.snapshot()! } });
    expect(again.at()).toEqual(SCENES[id].spawn);
    const bus = SCENES[id].targets.bus_stop!.stand;
    expect(Math.hypot(SCENES[id].spawn.x - bus.x, SCENES[id].spawn.y - bus.y)).toBeLessThan(20);
  }
});

describe('TC-T25.11: sơ đồ 4 cảnh', () => {
  test.each(all)('%s: mọi cặp điểm đứng có đường đi, không điểm nào nằm ngoài vùng đi được', (id, s) => {
    const points = [s.spawn, ...stands(s), ...(id === 'lake_moon' ? around : [])];
    for (const a of points)
      for (const b of points) {
        const path = findPath(s, a, b);
        expect(path[0]).toEqual(a);
        expect(path.at(-1)).toEqual(b);
        for (const p of samples(path)) expect(walkable(s, p), JSON.stringify([a, b, p])).toBe(true);
      }
  });

  test('Hồ Tròn đi theo cung ngắn hơn', () => {
    const top = findPath(SCENES.lake_moon, around[11]!, around[13]!);
    expect(Math.max(...top.map((p) => p.y))).toBeLessThan(ROUND.shore.y);
    expect(lengthOf(top)).toBeLessThan(150);
  });

  test.each(LAKES)('%s: điểm đứng của NPC, cây, bến xe không phải chỗ câu', (id) => {
    for (const p of [SCENES[id].spawn, ...stands(SCENES[id])]) expect(fishingSpotAt(SCENES[id], p), JSON.stringify(p)).toBeNull();
  });

  test('chỗ câu của từng hồ (BR6)', () => {
    expect(fishingSpotAt(SCENES.lake_eco, { x: 80, y: 182 })).toBe('left');
    expect(fishingSpotAt(SCENES.lake_eco, BRIDGE)).toBe('bridge');
    expect(fishingSpotAt(SCENES.lake_deep, { x: 190, y: 160 })).toBe('left');
    expect(fishingSpotAt(SCENES.lake_deep, { x: 290, y: 160 })).toBe('right');
    expect(fishingSpotAt(SCENES.lake_deep, { x: 240, y: 108 })).toBe('tip');
    for (const p of around) expect(fishingSpotAt(SCENES.lake_moon, p)).toBe('ring');
    expect(fishingSpotAt(SCENES.village, SCENES.village.spawn)).toBeNull();
  });
});

test('TC-T25.14: click Tiệm Câu ở phố thì đi tới nơi rồi mới có arrived rod_shop', () => {
  const { game, wait } = start('village');
  expect(game.dispatch({ type: 'walkTo', to: { x: 382, y: 100 } }).events).toEqual([]);
  expect(wait(100).events).toEqual([]);
  expect(wait(60_000).events).toEqual([{ type: 'arrived', at: 'rod_shop' }]);
  // quay mặt về phía cửa tiệm
  expect(game.view()).toMatchObject({ openPanel: 'rod_shop', player: { facing: 'right' } });
});

test('đang mở bảng thì không đi được; đích không có ở cảnh này thì báo not_here', () => {
  const { game, walk } = start('lake_eco');
  expect(game.view().can({ type: 'walkTo', to: 'quest_board' })).toEqual({ ok: false, reason: 'not_here' });
  walk('food_shop');
  expect(game.dispatch({ type: 'walkTo', to: BRIDGE })).toEqual({ events: [{ type: 'rejected', command: 'walkTo', reason: 'panel_open' }], persist: false });
  game.dispatch({ type: 'closePanel' });
  expect(game.view().can({ type: 'walkTo', to: BRIDGE })).toEqual({ ok: true });
});
