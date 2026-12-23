import { expect, test } from 'vitest';
import type { PanelId } from '../../src/core/types.ts';
import { startGame } from '../support/game.ts';
import { turnGame } from '../support/turn.ts';

const open = (panel: PanelId) => ({ type: 'openPanel', panel }) as const;
const rejected = (reason: string) => ({ events: [{ type: 'rejected', command: 'openPanel', reason }], persist: false });

test.each(['rod_shop', 'food_shop', 'fish_shop', 'routes', 'leave'] as const)('TC-T11.13: bảng %s phải đi tới nơi mới mở', (panel) => {
  const { game } = startGame();
  expect(game.dispatch(open(panel))).toEqual(rejected('not_here'));
  expect(game.view().openPanel).toBeNull();
});

test('TC-T11.19: đang mở một bảng thì không mở bảng khác', () => {
  const { game } = startGame();
  game.dispatch(open('inventory'));
  expect(game.dispatch(open('stats'))).toEqual(rejected('panel_open'));
  expect(game.view()).toMatchObject({ phase: 'panelOpen', openPanel: 'inventory' });
});

test('TC-T11.12: đang trong lượt câu thì không mở Hành trang, lượt không đổi', () => {
  const t = turnGame();
  t.game.dispatch({ type: 'cast' });
  expect(t.game.dispatch(open('inventory'))).toEqual(rejected('busy'));
  expect(t.game.view()).toMatchObject({ phase: 'waiting', openPanel: null });
});

test('chưa có nhân vật thì chưa mở được bảng nào', () => {
  const { game } = startGame({ start: { kind: 'empty', carry: null } });
  expect(game.dispatch(open('inventory'))).toEqual(rejected('not_here'));
});

test('đang đi mà mở Hành trang thì đứng lại tại chỗ, không tự đi tiếp khi đóng', () => {
  const { game, at, wait } = startGame();
  game.dispatch({ type: 'walkTo', to: 'bus_stop' });
  wait(500);
  const here = at();
  game.dispatch(open('inventory'));
  wait(10_000);
  expect(at()).toEqual(here);
  expect(game.view()).toMatchObject({ openPanel: 'inventory', player: { speed: 0 } });
  game.dispatch({ type: 'closePanel' });
  wait(10_000);
  expect(at()).toEqual(here);
  expect(game.view().phase).toBe('free');
});

test('TC-T11.10: hết mồi trùn, đổi sang mồi cơm trong Hành trang rồi quăng được ngay', () => {
  const t = turnGame((s) => ((s.equipment.selectedBaitId = 'worm'), (s.equipment.baits.worm = 0)));
  expect(t.game.view().can({ type: 'cast' })).toEqual({ ok: false, reason: 'no_bait' });
  t.game.dispatch(open('inventory'));
  t.game.dispatch({ type: 'selectBait', baitId: 'rice' });
  t.game.dispatch({ type: 'closePanel' });
  t.game.dispatch({ type: 'cast' });
  expect(t.game.view().phase).toBe('waiting');
});
