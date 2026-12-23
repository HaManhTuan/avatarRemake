import { describe, expect, test } from 'vitest';
import { SCENES } from '../../src/core/data/scenes.ts';
import { createGame } from '../../src/core/game.ts';
import { seededRng } from '../../src/core/rng.ts';
import type { Save } from '../../src/core/save.ts';
import type { Command, Facing, Point } from '../../src/core/types.ts';
import { castFrom, createWalker, fishingSpotAt, nearSpot, walkable } from '../../src/core/world.ts';
import { newSave, startGame } from '../support/game.ts';

type LakeScene = 'lake_eco' | 'lake_deep' | 'lake_moon';
const LAKES: LakeScene[] = ['lake_eco', 'lake_deep', 'lake_moon'];
/** Một chỗ câu đi tới được ở mỗi hồ. */
const SPOT: Record<LakeScene, Point> = { lake_eco: { x: 240, y: 143 }, lake_deep: { x: 240, y: 106 }, lake_moon: { x: 240, y: 209 } };
const CAST: Command = { type: 'cast' };

/** Đứng sẵn ở chỗ câu của một hồ. */
function atSpot(change?: (s: Save) => void, scene: LakeScene = 'lake_eco') {
  const g = startGame({ scene, change });
  g.walk(SPOT[scene]);
  const reject = (command: Command = CAST) => g.game.dispatch(command).events.find((e) => e.type === 'rejected');
  return { ...g, reject };
}

test('TC-T6.1: đủ điều kiện thì chờ cá, trừ 1 mồi và ghi ngay', () => {
  const { game } = atSpot();
  const out = game.dispatch(CAST);
  expect(out).toEqual({ events: [{ type: 'castStarted' }], persist: true });
  expect(game.view()).toMatchObject({ phase: 'waiting', hud: { baitCount: 9 } });
  expect(game.view().float).not.toBeNull();
  expect(game.snapshot()!.equipment.baits.rice).toBe(9);
});

describe('bị chặn thì không mất mồi', () => {
  const cases: [string, (s: Save) => void, string][] = [
    ['TC-T6.2: giỏ có 20 con', (s) => (s.basket = Array(20).fill({ speciesId: 'ca_chep', weight: 1.65, value: 60 })), 'basket_full'],
    ['TC-T6.3: độ bền 0', (s) => (s.equipment.rods.bamboo_old = 0), 'rod_broken'],
    ['TC-T6.4: thể lực 0', (s) => ((s.stats.stamina = 0), (s.stats.hunger = 50)), 'no_stamina'],
    ['TC-T6.7: hết mồi đang chọn, còn mồi khác', (s) => ((s.equipment.selectedBaitId = 'worm'), (s.equipment.baits.worm = 0), (s.equipment.baits.rice = 5)), 'no_bait'],
  ];
  for (const [name, change, reason] of cases)
    test(name, () => {
      const { game, reject } = atSpot(change);
      const before = game.snapshot()!;
      expect(game.view().can(CAST)).toEqual({ ok: false, reason });
      expect(reject()).toMatchObject({ reason });
      expect(game.snapshot()).toEqual(before);
      expect(game.view().phase).toBe('free');
    });

  test('TC-T6.5: độ no 0 vẫn quăng được', () => {
    const { game } = atSpot((s) => ((s.stats.stamina = 50), (s.stats.hunger = 0)));
    expect(game.view().can(CAST)).toEqual({ ok: true });
  });

  test('TC-T6.6, TC-T6.16: ngoài chỗ câu thì kèm gợi ý theo cảnh', () => {
    const hint = (scene: LakeScene | 'village', to?: Point) => {
      const g = startGame({ scene });
      if (to) g.walk(to);
      return g.game.view().can(CAST);
    };
    const no = (h: string) => ({ ok: false, reason: 'not_at_spot', hint: h });
    // cạnh Lão Ngư, không mở cửa hàng
    expect(hint('lake_eco', { x: 400, y: 128 })).toEqual(no('shore_or_bridge'));
    expect(hint('lake_moon', { x: 400, y: 128 })).toEqual(no('shore'));
    expect(hint('lake_deep')).toEqual(no('cape'));
    expect(hint('village')).toEqual(no('bus'));
    expect(hint('lake_eco')).toEqual(no('shore_or_bridge'));
  });

  test('TC-T6.18: đang đi ngang cầu thì moving', () => {
    const { game, wait, reject } = atSpot();
    game.dispatch({ type: 'walkTo', to: { x: 120, y: 143 } });
    wait(100);
    expect(reject()).toMatchObject({ reason: 'moving' });
    expect(game.snapshot()!.equipment.baits.rice).toBe(10);
  });
});

describe('thời gian chờ', () => {
  const waits = (baitId: 'rice' | 'vip_bait') => {
    const rng = seededRng(7);
    let now = 0;
    const times: number[] = [];
    for (let i = 0; i < 1000; i++) {
      const save = newSave((s) => {
        s.location.sceneId = 'lake_moon';
        s.equipment.selectedBaitId = baitId;
        s.equipment.baits[baitId] = 1;
      });
      const game = createGame({ start: { kind: 'save', save }, clock: { mono: () => now, wall: () => 0 }, rng });
      game.dispatch({ type: 'walkTo', to: SPOT.lake_moon });
      now += 60_000;
      game.dispatch(CAST);
      const from = now;
      // nhảy qua đoạn chưa thể cắn; cắn sớm hơn thì vẫn bị ghi là 1,5 giây và trượt
      now += 1500;
      while (!game.tick().events.length) now += 10;
      times.push((now - from) / 1000);
    }
    return [Math.min(...times), Math.max(...times)] as const;
  };

  test('TC-T6.8: mồi cơm chờ 3.0–6.0 giây', () => {
    const [min, max] = waits('rice');
    expect(min).toBeGreaterThanOrEqual(3);
    expect(max).toBeLessThanOrEqual(6.01);
    expect(max - min).toBeGreaterThan(2.5);
  });

  test('TC-T6.9: Mồi VIP chờ 1.65–3.30 giây', () => {
    const [min, max] = waits('vip_bait');
    expect(min).toBeGreaterThanOrEqual(1.65);
    expect(max).toBeLessThanOrEqual(3.31);
    expect(max - min).toBeGreaterThan(1.3);
  });
});

describe('cá cắn và giật', () => {
  // rng 0.5 và mồi cơm: cá cắn sau đúng 4.5 giây
  const cast = () => {
    const g = atSpot();
    g.game.dispatch(CAST);
    return g;
  };

  test('TC-T6.10: không giật trong 2.5 giây thì lỡ giật, trừ độ bền, thể lực, độ no', () => {
    const { game, wait } = cast();
    expect(wait(4500).events).toEqual([{ type: 'bite' }]);
    expect(game.view().phase).toBe('bite');
    expect(wait(2499).events).toEqual([]);
    const out = wait(1);
    expect(out).toEqual({ events: [{ type: 'turnEnded', outcome: 'missed' }, { type: 'statsChanged' }], persist: true });
    expect(game.view()).toMatchObject({ phase: 'result', result: { outcome: 'missed' }, float: null, hud: { durability: 29, stamina: 96, hunger: 97, basketCount: 0 } });
    wait(1500);
    expect(game.view()).toMatchObject({ phase: 'free', result: null });
  });

  test('TC-T6.10: không chỉ số nào xuống dưới 0', () => {
    const g = atSpot((s) => ((s.stats.stamina = 2), (s.stats.hunger = 1)));
    g.game.dispatch(CAST);
    g.wait(60_000);
    expect(g.game.view().hud).toMatchObject({ stamina: 0, hunger: 0 });
  });

  test('TC-T6.11: giật hoặc quăng khi đang chờ thì không có gì xảy ra', () => {
    const { game, wait } = cast();
    wait(1000);
    const before = game.snapshot();
    expect(game.dispatch({ type: 'hook' })).toEqual({ events: [], persist: false });
    expect(game.dispatch(CAST)).toEqual({ events: [], persist: false });
    expect(game.view().phase).toBe('waiting');
    expect(game.snapshot()).toEqual(before);
    expect(game.view().can(CAST)).toEqual({ ok: false, reason: 'busy' });
  });

  test('TC-T6.12: rời tab 60 giây khi đang chờ thì quay lại là lỡ giật', () => {
    const { game, wait } = cast();
    expect(wait(60_000).events.map((e) => e.type)).toEqual(['bite', 'turnEnded', 'statsChanged']);
    expect(game.view()).toMatchObject({ phase: 'free', hud: { durability: 29 } });
  });

  test('TC-T6.14: giật muộn khi chưa tick vẫn là lỡ giật', () => {
    const g = cast();
    g.wait(4500);
    g.advance(2600);
    const out = g.game.dispatch({ type: 'hook' });
    expect(out.events).toContainEqual({ type: 'turnEnded', outcome: 'missed' });
    expect(out.events.map((e) => e.type)).not.toContain('qteStarted');
  });

  test('giật kịp thì vào QTE', () => {
    const { game, wait } = cast();
    wait(4500);
    expect(game.dispatch({ type: 'hook' }).events).toEqual([{ type: 'qteStarted' }]);
    expect(game.view().phase).toBe('qte');
    expect(game.view().float).not.toBeNull();
  });

  test('đang trong lượt câu thì không đi được', () => {
    const { game, at } = cast();
    const before = at();
    expect(game.dispatch({ type: 'walkTo', to: 'bus_stop' }).events).toEqual([{ type: 'rejected', command: 'walkTo', reason: 'busy' }]);
    expect(at()).toEqual(before);
  });
});

/** Mọi điểm đi được của mọi chỗ câu, cách nhau 2 đơn vị. */
function spotPoints(id: LakeScene): Point[] {
  const scene = SCENES[id];
  const points: Point[] = [];
  for (let x = 0; x <= 480; x += 2)
    for (let y = 0; y <= 240; y += 2) if (walkable(scene, { x, y }) && fishingSpotAt(scene, { x, y })) points.push({ x, y });
  return points;
}

/** Phao nằm trong mặt nước nhìn thấy, không đè lên đất đi được (cầu, mũi đá, bờ). */
function inWater(id: LakeScene, p: Point): boolean {
  const scene = SCENES[id];
  const { pond, bridge } = scene.lake!;
  const inside = (r: { x0: number; y0: number; x1: number; y1: number }) => p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1;
  const dx = Math.max(pond.x0 + pond.r - p.x, 0, p.x - (pond.x1 - pond.r));
  const dy = Math.max(pond.y0 + pond.r - p.y, 0, p.y - (pond.y1 - pond.r));
  return inside(pond) && Math.hypot(dx, dy) <= pond.r && !(bridge && inside(bridge)) && !walkable(scene, p);
}

test('TC-T6.17 (AC-FR5.8): phao luôn rơi xuống nước, với mọi điểm và hướng quay', () => {
  for (const id of LAKES) {
    const points = spotPoints(id);
    expect(points.length).toBeGreaterThan(50);
    const bad = points.flatMap((at) => (['left', 'right'] as Facing[]).filter((facing) => !inWater(id, castFrom(SCENES[id], at, facing).float)).map((facing) => `${id} ${at.x},${at.y} ${facing}`));
    expect(bad).toEqual([]);
  }
});

test('TC-T6.15: quay ra nước; trên cầu và đầu mũi đá thì giữ hướng', () => {
  const eco = SCENES.lake_eco;
  expect(castFrom(eco, { x: 80, y: 110 }, 'left').facing).toBe('right');
  expect(castFrom(eco, { x: 398, y: 110 }, 'right').facing).toBe('left');
  for (const facing of ['left', 'right'] as const) {
    expect(castFrom(eco, { x: 240, y: 143 }, facing).facing).toBe(facing);
    expect(castFrom(SCENES.lake_deep, { x: 240, y: 106 }, facing).facing).toBe(facing);
  }
  // sát đầu cầu, phía trước không đủ nước thì tự quay lại
  expect(castFrom(eco, { x: 90, y: 143 }, 'left').facing).toBe('right');
  expect(castFrom(eco, { x: 390, y: 143 }, 'right').facing).toBe('left');
});

test('TC-T6.16 (AC-FR5.9): gợn sóng nằm trên nước, click vào đó thì tới được chỗ câu', () => {
  for (const id of LAKES) {
    const scene = SCENES[id];
    // chỗ xuất phát và chỗ đứng của mọi vật trong hồ, trừ nơi vốn đã là chỗ câu
    const stands = [scene.spawn, ...Object.values(scene.targets).map((t) => t.stand)].filter((p) => !fishingSpotAt(scene, p));
    for (const at of stands) {
      const { water } = nearSpot(scene, at);
      expect(inWater(id, water), `${id} ${at.x},${at.y}`).toBe(true);
      // đứng ở `at` rồi click vào gợn sóng thì tới chỗ câu
      let now = 0;
      const walker = createWalker({ mono: () => now });
      walker.enter({ ...scene, spawn: at });
      walker.go(water);
      now += 60_000;
      expect(fishingSpotAt(scene, walker.now().at), `${id} ${at.x},${at.y}`).not.toBeNull();
    }
  }
});
