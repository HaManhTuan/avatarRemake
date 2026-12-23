import { expect, test } from 'vitest';
import { SCENES } from '../../src/core/data/scenes.ts';
import { nearSpot } from '../../src/core/world.ts';
import type { Save } from '../../src/core/save.ts';
import { startGame } from '../support/game.ts';

/** Vừa ngồi xuống gốc cây của Hồ Sinh Thái. */
function resting(stats: Save['stats'] = { stamina: 0, hunger: 10 }) {
  const g = startGame({ scene: 'lake_eco', change: (s) => (s.stats = { ...stats }) });
  g.walk('tree');
  expect(g.game.view().phase).toBe('resting');
  /** Cho game chạy từng khung hình như thật. */
  const frames = (ms: number) => {
    for (let t = 0; t < ms; t += 50) g.wait(50);
  };
  const stat = () => (({ stamina, hunger }) => ({ stamina, hunger }))(g.game.snapshot()!.stats);
  return { ...g, frames, stat };
}

test('TC-T11.3 (AC-FR17.1): ngồi 30 giây hồi 20 thể lực, 10 độ no', () => {
  const { frames, stat } = resting();
  frames(30_000);
  expect(stat()).toEqual({ stamina: 20, hunger: 20 });
});

test('mỗi nhịp 3 giây báo đổi chỉ số và lưu; đã đầy thì thôi', () => {
  const { wait, stat } = resting({ stamina: 98, hunger: 100 });
  expect(wait(2999)).toEqual({ events: [], persist: false });
  expect(wait(1)).toEqual({ events: [{ type: 'statsChanged' }], persist: true });
  expect(stat()).toEqual({ stamina: 100, hunger: 100 });
  expect(wait(3000)).toEqual({ events: [], persist: false });
});

test('khung hình tới muộn vẫn tính đủ nhịp', () => {
  const { wait, stat } = resting();
  wait(10_000);
  wait(2000);
  expect(stat()).toEqual({ stamina: 8, hunger: 14 });
});

test('TC-T11.4 (AC-FR17.2): ngồi 2 giây rồi đi thì không hồi gì', () => {
  const { game, wait, stat } = resting();
  wait(2000);
  game.dispatch({ type: 'walkTo', to: { x: 60, y: 225 } });
  expect(game.view().phase).toBe('walking');
  wait(60_000);
  expect(game.view().phase).toBe('free');
  expect(stat()).toEqual({ stamina: 0, hunger: 10 });
});

test('đang ngồi mà click lại gốc cây thì ngồi tiếp, không mất nhịp đang đếm', () => {
  const { game, at, wait, stat } = resting();
  wait(2000);
  game.dispatch({ type: 'walkTo', to: 'tree' });
  game.dispatch({ type: 'walkTo', to: { x: 20, y: 90 } });
  expect(game.view().phase).toBe('resting');
  expect(at()).toEqual({ x: 46, y: 150 });
  wait(1000);
  expect(stat()).toEqual({ stamina: 2, hunger: 11 });
});

test('TC-T11.7 (AC-FR11.5): ngồi nghỉ thì nhắm mắt, không hiện mệt', () => {
  const { game } = resting({ stamina: 20, hunger: 20 });
  expect(game.view().mood).toEqual({ expression: 'RESTING_TREE', bubble: 'zzz' });
});

test('TC-T11.8 (AC-FR17.3): mở Hành trang trong 30 giây vẫn hồi và vẫn ngồi', () => {
  const { game, frames, stat } = resting();
  game.dispatch({ type: 'openPanel', panel: 'inventory' });
  frames(30_000);
  expect(game.view()).toMatchObject({ phase: 'resting', openPanel: 'inventory' });
  game.dispatch({ type: 'closePanel' });
  expect(stat()).toEqual({ stamina: 20, hunger: 20 });
  expect(game.view()).toMatchObject({ phase: 'resting', openPanel: null });
});

test('TC-T11.9 (AC-FR17.4): ẩn tab thì không hồi, quay lại đếm tiếp nhịp đang dở', () => {
  const { game, wait, advance, stat } = resting();
  wait(5000);
  game.dispatch({ type: 'visibilityChanged', visible: false });
  advance(60_000);
  game.dispatch({ type: 'visibilityChanged', visible: true });
  expect(stat()).toEqual({ stamina: 2, hunger: 11 });
  wait(1000);
  expect(stat()).toEqual({ stamina: 4, hunger: 12 });
  wait(3000);
  expect(stat()).toEqual({ stamina: 6, hunger: 13 });
  expect(game.view().phase).toBe('resting');
});

test('đi tới gốc cây trong lúc tab ẩn thì chỉ hồi từ khi quay lại', () => {
  const { game, advance, wait } = startGame({ scene: 'lake_eco', change: (s) => (s.stats = { stamina: 0, hunger: 10 }) });
  game.dispatch({ type: 'walkTo', to: 'tree' });
  game.dispatch({ type: 'visibilityChanged', visible: false });
  wait(60_000);
  advance(60_000);
  game.dispatch({ type: 'visibilityChanged', visible: true });
  expect(game.view()).toMatchObject({ phase: 'resting', hud: { stamina: 0 } });
  wait(3000);
  expect(game.view().hud!.stamina).toBe(2);
});

test('TC-T11.18: đang ngồi mà bấm Space thì không quăng, vẫn ngồi', () => {
  const { game } = resting();
  const { events } = game.dispatch({ type: 'cast' });
  expect(events).toMatchObject([{ type: 'rejected', command: 'cast', reason: 'not_at_spot' }]);
  expect(game.view().phase).toBe('resting');
});

test.each(['lake_eco', 'lake_deep', 'lake_moon'] as const)('EC2: hết sức và hết Xu ở %s, ngồi gốc cây rồi câu lại được', (scene) => {
  const { game, at, walk, wait } = startGame({ scene, change: (s) => ((s.stats = { stamina: 0, hunger: 0 }), (s.currency.xu = 0)) });
  walk('tree');
  wait(3000);
  expect(game.view()).toMatchObject({ phase: 'resting', hud: { stamina: 2, hunger: 1 } });
  // lưng dựa cây, mặt nhìn ra hồ
  expect(game.view().player!.facing).toBe('right');
  walk(nearSpot(SCENES[scene], at()).stand);
  game.dispatch({ type: 'cast' });
  expect(game.view().phase).toBe('waiting');
});
