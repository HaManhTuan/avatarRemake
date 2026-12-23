import { expect, test } from 'vitest';
import type { Save } from '../../src/core/save.ts';
import type { Command } from '../../src/core/types.ts';
import { startGame } from '../support/game.ts';

const ro = { speciesId: 'ca_ro', weight: 0.85, value: 42 };
const chep = { speciesId: 'ca_chep', weight: 1.65, value: 60 };
const map = { speciesId: 'ca_map', weight: 9.5, value: 450 };
/** Đang đứng ở quầy Thương Lái của Hồ Sinh Thái, có 500 Xu. */
function stall(basket: Save['basket']) {
  const g = startGame({ scene: 'lake_eco', change: (s) => (s.basket = basket) });
  g.walk('fish_shop');
  expect(g.game.view().openPanel).toBe('fish_shop');
  return { ...g, send: (command: Command) => g.game.dispatch(command) };
}
const rejected = (command: Command['type'], reason: string) => ({ events: [{ type: 'rejected', command, reason }], persist: false });

test('TC-T12.1 (AC-FR16.1): bán một con Cá rô được 42 Xu', () => {
  const { send, game } = stall([chep, ro]);
  expect(send({ type: 'sellFish', index: 1 })).toEqual({ events: [{ type: 'xuChanged', delta: 42 }], persist: true });
  expect(game.view()).toMatchObject({ hud: { xu: 542, basketCount: 1 }, basket: [chep], openPanel: 'fish_shop' });
});

test('TC-T12.2 (AC-FR16.2): bán tất cả được 552 Xu, giỏ rỗng', () => {
  const { send, game } = stall([ro, chep, map]);
  expect(send({ type: 'sellAll' })).toEqual({ events: [{ type: 'xuChanged', delta: 552 }], persist: true });
  expect(game.view()).toMatchObject({ hud: { xu: 1052, basketCount: 0 }, basket: [] });
});

test('TC-T12.3 (AC-FR16.3): giỏ rỗng thì không bán được gì', () => {
  const { send, game } = stall([]);
  expect(game.view().can({ type: 'sellAll' })).toEqual({ ok: false, reason: 'basket_empty' });
  expect(send({ type: 'sellAll' })).toEqual(rejected('sellAll', 'basket_empty'));
  expect(send({ type: 'sellFish', index: 0 })).toEqual(rejected('sellFish', 'basket_empty'));
  expect(game.view().hud!.xu).toBe(500);
});

test.each([-1, 1, 0.5])('TC-T12.6: vị trí %s không có trong giỏ', (index) => {
  const { send, game } = stall([ro]);
  expect(send({ type: 'sellFish', index })).toEqual(rejected('sellFish', 'no_such_item'));
  expect(game.view()).toMatchObject({ hud: { xu: 500 }, basket: [ro] });
});

test('ở xa Thương Lái thì không bán được', () => {
  const { game } = startGame({ change: (s) => (s.basket = [ro]) });
  expect(game.dispatch({ type: 'sellAll' })).toEqual(rejected('sellAll', 'not_here'));
});
