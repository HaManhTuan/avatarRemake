import { expect, test } from 'vitest';
import type { FoodId } from '../../src/core/data/foods.ts';
import type { Save } from '../../src/core/save.ts';
import type { Command } from '../../src/core/types.ts';
import { startGame } from '../support/game.ts';
import { turnGame } from '../support/turn.ts';

/** Đang đứng ở quầy Cô Hàng Rong của Hồ Sinh Thái. */
function stall(change: (s: Save) => void) {
  const g = startGame({ scene: 'lake_eco', change });
  g.walk('food_shop');
  expect(g.game.view().openPanel).toBe('food_shop');
  return { ...g, send: (command: Command) => g.game.dispatch(command) };
}
const rejected = (command: Command['type'], why: object) => ({ events: [{ type: 'rejected', command, ...why }], persist: false });
const buy = (foodId: FoodId, use: 'now' | 'bag') => ({ type: 'buyFood', foodId, use }) as const;

test('TC-T11.1, TC-T27.12 (AC-FR15.1, AC-FR35.1): mua Trà sữa dùng ngay, báo số thật được cộng, chỉ số không quá 100', () => {
  const { send, game } = stall((s) => ((s.currency.xu = 100), (s.stats = { stamina: 60, hunger: 90 })));
  expect(send(buy('milk_tea', 'now'))).toEqual({ events: [{ type: 'xuChanged', delta: -85 }, { type: 'statsChanged' }, { type: 'ate', foodId: 'milk_tea', stamina: 40, hunger: 10 }], persist: true });
  expect(game.view()).toMatchObject({ hud: { xu: 15, stamina: 100, hunger: 100 }, bag: [], openPanel: 'food_shop' });
});

test('TC-T11.2 (AC-FR15.2): túi đủ 10 món thì chỉ còn dùng ngay', () => {
  const { send, game } = stall((s) => (s.foodBag = Array<FoodId>(10).fill('bread')));
  expect(game.view().can(buy('water', 'now'))).toEqual({ ok: true });
  expect(send(buy('water', 'bag'))).toEqual(rejected('buyFood', { reason: 'bag_full' }));
  expect(game.view()).toMatchObject({ hud: { xu: 500 } });
  expect(game.view().bag).toHaveLength(10);
});

test('TC-T11.16: cất Bánh mì vào túi thì chỉ số không đổi', () => {
  const { send, game } = stall((s) => ((s.currency.xu = 100), (s.stats = { stamina: 60, hunger: 50 })));
  expect(send(buy('bread', 'bag'))).toEqual({ events: [{ type: 'xuChanged', delta: -40 }, { type: 'bagChanged' }], persist: true });
  expect(game.view()).toMatchObject({ hud: { xu: 60, stamina: 60, hunger: 50 }, bag: ['bread'] });
});

test('TC-T11.17: thiếu 1 Xu thì không mua được, kể cả để dành', () => {
  const { send, game } = stall((s) => (s.currency.xu = 24));
  for (const use of ['now', 'bag'] as const) expect(send(buy('water', use))).toEqual(rejected('buyFood', { reason: 'not_enough_xu', missing: 1 }));
  expect(game.view()).toMatchObject({ hud: { xu: 24 }, bag: [] });
});

test('ở xa Cô Hàng Rong thì không mua được đồ ăn', () => {
  const { game } = startGame();
  expect(game.dispatch(buy('water', 'now'))).toEqual(rejected('buyFood', { reason: 'not_here' }));
});

test('TC-T11.5: ở phố dùng Bánh mì trong túi, chỉ bớt đúng món đó', () => {
  const { game } = startGame({ change: (s) => ((s.foodBag = ['water', 'bread', 'bread']), (s.stats = { stamina: 95, hunger: 20 })) });
  expect(game.dispatch({ type: 'eatFromBag', index: 1 })).toEqual({ events: [{ type: 'bagChanged' }, { type: 'statsChanged' }, { type: 'ate', foodId: 'bread', stamina: 5, hunger: 35 }], persist: true });
  expect(game.view()).toMatchObject({ bag: ['water', 'bread'], hud: { stamina: 100, hunger: 55 } });
});

test('TC-T11.6: đang chờ cá thì không dùng được món trong túi', () => {
  const t = turnGame((s) => (s.foodBag = ['bread']));
  t.game.dispatch({ type: 'cast' });
  expect(t.game.dispatch({ type: 'eatFromBag', index: 0 })).toEqual(rejected('eatFromBag', { reason: 'busy' }));
  expect(t.game.view().bag).toEqual(['bread']);
});

test.each([-1, 1, 0.5])('TC-T11.20: vị trí %s không có trong túi', (index) => {
  const { game } = startGame({ change: (s) => (s.foodBag = ['bread']) });
  expect(game.dispatch({ type: 'eatFromBag', index })).toEqual(rejected('eatFromBag', { reason: 'no_such_item' }));
});
