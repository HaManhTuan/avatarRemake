import { describe, expect, test } from 'vitest';
import { createGame } from '../../src/core/game.ts';
import { dayOf } from '../../src/core/clock.ts';
import { seededRng } from '../../src/core/rng.ts';
import type { Save } from '../../src/core/save.ts';
import type { Arrow, Point } from '../../src/core/types.ts';
import { fishingSpotAt, resolveClick, walkable } from '../../src/core/world.ts';
import { SCENES } from '../../src/core/data/scenes.ts';
import { newSave } from '../support/game.ts';

type LakeScene = 'lake_eco' | 'lake_deep' | 'lake_moon';
const BRIDGE = { x: 240, y: 143 };
/** rng cố định cho đúng loài: chọn loài lấy số đầu tiên sau lượt chờ. */
const MAP_SHARK = 0.99;

function game(options: { change?: (s: Save) => void; rng?: () => number; scene?: LakeScene; at?: Point; hour?: number } = {}) {
  let now = 0;
  const scene = options.scene ?? 'lake_eco';
  const wall = new Date(2026, 11, 22, options.hour ?? 12).getTime();
  const save = newSave((s) => {
    s.location.sceneId = scene;
    s.quests.date = dayOf(wall);
    options.change?.(s);
  });
  const g = createGame({ start: { kind: 'save', save }, clock: { mono: () => now, wall: () => wall }, rng: options.rng ?? (() => 0.5) });
  const wait = (ms: number) => ((now += ms), g.tick());
  g.dispatch({ type: 'walkTo', to: options.at ?? BRIDGE });
  wait(60_000);
  /** Quăng, chờ cắn, giật. Trả thời gian đã chờ cá. */
  function hook() {
    g.dispatch({ type: 'cast' });
    let waited = 0;
    while (g.view().phase === 'waiting') wait(10), (waited += 10);
    g.dispatch({ type: 'hook' });
    return waited;
  }
  const keys = () => [...g.view().qte!.keys];
  const press = (key: Arrow) => g.dispatch({ type: 'qteKey', key });
  const other = (key: Arrow): Arrow => (key === 'up' ? 'down' : 'up');
  const win = () => keys().map(press).at(-1)!;
  const lose = () => [0, 1, 2].map(() => press(other(g.view().qte!.keys[g.view().qte!.index]!))).at(-1)!;
  return { g, wait, hook, press, keys, win, lose, other };
}
/** Cần số `rng` riêng cho lúc chọn loài để ra Cá mập con. */
const shark = () => {
  let call = 0;
  return () => (++call === 2 ? MAP_SHARK : 0.5);
};

test('TC-T7.10: Cần trúc với Cá chép có 6,0 giây', () => {
  // rng 0.5 rơi vào Cá chép (sau Lon nước, Giày cũ, Cá rô)
  const t = game({ change: (s) => ((s.equipment.rods.bamboo_pro = 60), (s.equipment.equippedRodId = 'bamboo_pro')), });
  t.hook();
  expect(t.g.view().qte).toMatchObject({ index: 0, mistakes: 0, totalMs: 6000, leftMs: 6000, slowed: false });
  expect(t.keys()).toHaveLength(4);
});

test('TC-T7.6: thắng ngay khi đúng phím cuối', () => {
  const t = game({ rng: shark() });
  t.hook();
  const keys = t.keys();
  for (const key of keys.slice(0, -1)) expect(t.press(key).events).toEqual([{ type: 'keyAccepted', key }]);
  const out = t.press(keys.at(-1)!);
  expect(out.persist).toBe(true);
  expect(out.events.map((e) => e.type)).toEqual(['keyAccepted', 'turnEnded', 'statsChanged']);
  expect(t.g.view()).toMatchObject({ phase: 'result', qte: null, float: null, result: { outcome: 'won', fish: { speciesId: 'ca_map' } } });
});

test('TC-T7.7: sai thì đồng hồ vẫn chạy', () => {
  const t = game();
  t.hook();
  t.wait(1000);
  t.press(t.keys()[0]!);
  expect(t.press(t.other(t.keys()[1]!)).events[0]!.type).toBe('keyWrong');
  expect(t.g.view().qte).toMatchObject({ index: 0, mistakes: 1, leftMs: t.g.view().qte!.totalMs - 1000 });
});

test('TC-T7.9: hết giờ là thua, phím bấm sau đó bị bỏ qua', () => {
  const t = game();
  t.hook();
  const total = t.g.view().qte!.totalMs;
  const key = t.keys()[0]!;
  t.wait(total - 1);
  expect(t.g.view().phase).toBe('qte');
  expect(t.wait(1).events[0]).toMatchObject({ type: 'turnEnded', outcome: 'lost' });
  expect(t.press(key).events).toEqual([]);
});

describe('trừ sau lượt (BR11)', () => {
  const set = (dur: number, stamina: number, hunger: number) => (s: Save) => {
    s.equipment.rods.bamboo_old = dur;
    s.stats = { stamina, hunger };
  };
  const full = set(30, 100, 100);

  test('TC-T7.13: thắng Cá mập con', () => {
    const t = game({ change: full, rng: shark() });
    t.hook();
    t.win();
    expect(t.g.view().hud).toMatchObject({ durability: 28, stamina: 91, hunger: 97, basketCount: 1 });
  });
  test('TC-T7.14: thua Cá mập con trừ như thắng, không có cá', () => {
    const t = game({ change: full, rng: shark() });
    t.hook();
    t.lose();
    expect(t.g.view().hud).toMatchObject({ durability: 28, stamina: 91, hunger: 97, basketCount: 0 });
    expect(t.g.view().result).toMatchObject({ outcome: 'lost' });
  });
  test('TC-T7.15: không chỉ số nào âm, vẫn nhận cá', () => {
    const t = game({ change: set(1, 5, 2), rng: shark() });
    t.hook();
    t.win();
    expect(t.g.view().hud).toMatchObject({ durability: 0, stamina: 0, hunger: 0, basketCount: 1 });
  });
});

test('TC-T7.20: kỷ lục đếm cá câu được, lần hụt và con nặng nhất', () => {
  const t = game({ rng: shark() });
  t.hook();
  t.win();
  const { weight } = t.g.view().basket[0]!;
  t.wait(2000);
  t.hook();
  t.lose();
  expect(t.g.view().stats).toMatchObject({ totalCaught: 1, totalMissed: 1, heaviestFishKg: weight });
});

test('lỡ giật cũng là một lần hụt', () => {
  const t = game();
  t.g.dispatch({ type: 'cast' });
  t.wait(60_000);
  expect(t.g.view().stats.totalMissed).toBe(1);
});

test('TC-T7.22 (AC-FR7.6): mọi chỗ câu ra cùng một loài với cùng nguồn ngẫu nhiên', () => {
  for (const scene of ['lake_eco', 'lake_deep', 'lake_moon'] as const) {
    const points: Point[] = [];
    for (let x = 0; x <= 480; x += 12)
      for (let y = 0; y <= 240; y += 6) // bỏ điểm trùng vùng click của vật: click ở đó là đi tới vật
        if (walkable(SCENES[scene], { x, y }) && fishingSpotAt(SCENES[scene], { x, y }) && !resolveClick(SCENES[scene], { x, y }).target) points.push({ x, y });
    expect(points.length).toBeGreaterThan(5);
    const species = new Set(
      points.map((at) => {
        const t = game({ scene, at, rng: seededRng(11) });
        t.hook();
        t.win();
        return t.g.view().basket[0]!.speciesId;
      }),
    );
    expect(species.size).toBe(1);
  }
});

test('TC-T7.24 (AC-FR30.3): giờ trong ngày không đổi cá, thời gian chờ và độ khó', () => {
  const at = (hour: number) => {
    const t = game({ hour, rng: seededRng(5) });
    const waited = t.hook();
    const qte = t.g.view().qte!;
    const seen = { waited, keys: qte.keys, totalMs: qte.totalMs };
    t.win();
    return { ...seen, fish: t.g.view().basket[0] };
  };
  expect(at(22)).toEqual(at(12));
});
