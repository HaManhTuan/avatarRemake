import { describe, expect, test } from 'vitest';
import { type Rect, type Scene, SCENES } from '../../src/core/data/scenes.ts';
import { createGame } from '../../src/core/game.ts';
import { createSave, type SceneId } from '../../src/core/save.ts';
import type { Point, TargetId } from '../../src/core/types.ts';
import { findPath, fishingSpotAt, lengthOf, resolveClick, SPEED } from '../../src/core/world.ts';

const LAKES = ['lake_eco', 'lake_deep', 'lake_moon'] as const;
const all = Object.entries(SCENES) as [SceneId, Scene][];
const inside = (r: Rect, p: Point) => p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1;
const walkable = (s: Scene, p: Point) => Object.values(s.regions).some((r) => inside(r, p));
const stands = (s: Scene) => Object.values(s.targets).map((t) => t.stand);

function start(sceneId: SceneId) {
  const save = createSave({ name: 'Bờm_9x', gender: 'male', outfitId: 'male1' });
  save.location.sceneId = sceneId;
  let now = 0;
  const game = createGame({ start: { kind: 'save', save }, clock: { mono: () => now, wall: () => 0 }, rng: () => 0.5 });
  const at = () => ({ x: game.view().player!.x, y: game.view().player!.y });
  const wait = (ms: number) => ((now += ms), game.tick());
  const walk = (to: Point | TargetId) => (game.dispatch({ type: 'walkTo', to }), wait(60_000));
  return { game, at, wait, walk };
}
const BRIDGE = { x: 240, y: 143 };

describe('đi lại trong hồ', () => {
  test('TC-T5.1: từ cầu tới Thương Lái, cửa hàng chỉ mở khi đã tới', () => {
    const { game, at, wait, walk } = start('lake_eco');
    walk(BRIDGE);
    expect(at()).toEqual(BRIDGE);
    // click vào người Thương Lái
    expect(game.dispatch({ type: 'walkTo', to: { x: 340, y: 210 } })).toEqual({ events: [], persist: false });
    const ms = (lengthOf(findPath(SCENES.lake_eco, BRIDGE, SCENES.lake_eco.targets.fish_shop!.stand)) / SPEED) * 1000;
    expect(wait(ms - 20).events).toEqual([]);
    expect(game.view()).toMatchObject({ phase: 'walking', openPanel: null });
    expect(wait(40).events).toEqual([{ type: 'arrived', at: 'fish_shop' }]);
    expect(game.view()).toMatchObject({ phase: 'panelOpen', openPanel: 'fish_shop', player: { facing: 'left' } });
  });

  test('tốc độ 120 đơn vị mỗi giây, quay mặt theo hướng đi', () => {
    const { game, at, wait } = start('lake_eco');
    const from = at();
    game.dispatch({ type: 'walkTo', to: { x: from.x + 100, y: from.y } });
    wait(500);
    expect(at().x).toBeCloseTo(from.x + 60);
    expect(game.view().player!.facing).toBe('right');
    game.dispatch({ type: 'walkTo', to: from });
    wait(250);
    expect(at().x).toBeCloseTo(from.x + 30);
    expect(game.view().player!.facing).toBe('left');
  });

  test('TC-T5.2: đang tới Lão Ngư mà click chỗ khác thì đổi hướng, cửa hàng không mở', () => {
    const { game, at, wait } = start('lake_eco');
    game.dispatch({ type: 'walkTo', to: 'rod_shop' });
    wait(500);
    const ground = { x: 120, y: 226 };
    game.dispatch({ type: 'walkTo', to: ground });
    expect(wait(60_000).events).toEqual([{ type: 'arrived', at: null }]);
    expect(at()).toEqual(ground);
    expect(game.view()).toMatchObject({ phase: 'free', openPanel: null });
  });

  test('TC-T5.3: click giữa mặt nước thì tới bờ gần nhất', () => {
    const { at, walk } = start('lake_eco');
    walk({ x: 150, y: 175 });
    expect(at()).toEqual({ x: 150, y: 208 });
    walk({ x: 110, y: 110 });
    expect(at()).toEqual({ x: 88, y: 110 });
  });

  test('TC-T5.11: click mặt nước sát cầu thì không lên cầu', () => {
    const s = SCENES.lake_eco;
    for (let x = 100; x <= 380; x += 10)
      for (const y of [s.lake!.bridge.y0 - 1, s.lake!.bridge.y1 + 1]) {
        const { to } = resolveClick(s, { x, y });
        expect(inside(s.regions.bridge!, to), `${x},${y}`).toBe(false);
        expect(walkable(s, to)).toBe(true);
      }
    expect(resolveClick(s, { x: 200, y: s.lake!.bridge.y0 })).toEqual({ to: { x: 200, y: s.regions.bridge!.y0 }, target: null });
  });

  test('TC-T5.14: ghế đá và gốc cây là cùng một chỗ nghỉ', () => {
    for (const click of [{ x: 24, y: 150 }, { x: 24, y: 120 }]) {
      const { game, at, wait } = start('lake_eco');
      game.dispatch({ type: 'walkTo', to: click });
      expect(wait(60_000).events).toEqual([{ type: 'arrived', at: 'tree' }]);
      expect(at()).toEqual(SCENES.lake_eco.targets.tree!.stand);
    }
  });
});

test('TC-T5.9: vào làng đứng giữa làng, vào hồ hoặc mở lại game khi ở cầu thì đứng cạnh cổng về làng', () => {
  const { game, at, walk } = start('village');
  expect(at()).toEqual({ x: 240, y: 190 });
  walk('gate_lake_eco');
  expect(at()).toEqual(SCENES.lake_eco.spawn);
  walk(BRIDGE);
  const again = createGame({ start: { kind: 'save', save: game.snapshot()! }, clock: { mono: () => 0, wall: () => 0 }, rng: () => 0.5 });
  expect(again.view().player).toMatchObject(SCENES.lake_eco.spawn);
  for (const id of LAKES) {
    const { spawn, targets } = SCENES[id];
    expect(Math.hypot(spawn.x - targets.gate_village!.stand.x, spawn.y - targets.gate_village!.stand.y)).toBeLessThan(20);
  }
  walk('gate_village');
  expect(at()).toEqual({ x: 240, y: 190 });
});

describe('TC-T5.10: sơ đồ 4 cảnh', () => {
  test.each(all)('%s: mọi cặp điểm đứng có đường đi nằm trong vùng đi được', (_, s) => {
    const points = [s.spawn, ...stands(s), ...Object.values(s.regions).map((r) => ({ x: (r.x0 + r.x1) / 2, y: (r.y0 + r.y1) / 2 }))];
    for (const a of points)
      for (const b of points) {
        const path = findPath(s, a, b);
        expect(path[0]).toEqual(a);
        expect(path.at(-1)).toEqual(b);
        for (let i = 1; i < path.length; i++)
          for (let t = 0; t <= 1; t += 0.02) {
            const p = { x: path[i - 1]!.x + (path[i]!.x - path[i - 1]!.x) * t, y: path[i - 1]!.y + (path[i]!.y - path[i - 1]!.y) * t };
            expect(walkable(s, p), JSON.stringify([a, b, p])).toBe(true);
          }
      }
  });

  test('sang bờ kia thì đi tuyến ngắn hơn giữa cầu và lối trước ao', () => {
    const s = SCENES.lake_eco;
    const viaBridge = (a: Point, b: Point) => findPath(s, a, b).some((p) => p.y > 136 && p.y < 150);
    expect(viaBridge({ x: 70, y: 110 }, { x: 410, y: 110 })).toBe(true);
    expect(viaBridge({ x: 70, y: 200 }, { x: 410, y: 200 })).toBe(false);
  });

  test.each(LAKES)('%s: điểm đứng của NPC, cây, cổng không phải chỗ câu', (id) => {
    for (const p of [SCENES[id].spawn, ...stands(SCENES[id])]) expect(fishingSpotAt(SCENES[id], p)).toBeNull();
  });
});

test.each(LAKES)('%s: 3 chỗ câu nằm trong vùng đi được, trừ đoạn ngay đầu cầu', (id) => {
  const s = SCENES[id];
  for (const { areas } of Object.values(s.lake!.spots))
    for (const r of areas) for (const p of [{ x: r.x0, y: r.y0 }, { x: r.x1, y: r.y1 }]) expect(walkable(s, p)).toBe(true);
  expect(fishingSpotAt(s, { x: 80, y: 182 })).toBe('left');
  expect(fishingSpotAt(s, { x: 400, y: 182 })).toBe('right');
  expect(fishingSpotAt(s, BRIDGE)).toBe('bridge');
  expect(fishingSpotAt(s, { x: 80, y: 143 })).toBeNull();
  expect(fishingSpotAt(s, { x: 200, y: 220 })).toBeNull();
  expect(fishingSpotAt(SCENES.village, { x: 240, y: 190 })).toBeNull();
});

test('đang mở bảng thì không đi được; đích không có ở cảnh này thì báo not_here', () => {
  const { game, walk } = start('lake_eco');
  expect(game.view().can({ type: 'walkTo', to: 'quest_board' })).toEqual({ ok: false, reason: 'not_here' });
  walk('food_shop');
  expect(game.dispatch({ type: 'walkTo', to: BRIDGE })).toEqual({ events: [{ type: 'rejected', command: 'walkTo', reason: 'panel_open' }], persist: false });
  game.dispatch({ type: 'closePanel' });
  expect(game.view().can({ type: 'walkTo', to: BRIDGE })).toEqual({ ok: true });
});

test('bảng nhiệm vụ ở làng mở bảng quests', () => {
  const { game, walk } = start('village');
  walk('quest_board');
  expect(game.view()).toMatchObject({ phase: 'panelOpen', openPanel: 'quests' });
});
