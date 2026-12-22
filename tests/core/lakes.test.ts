import { expect, test } from 'vitest';
import type { Game } from '../../src/core/game.ts';
import type { LakeId } from '../../src/core/data/lakes.ts';
import type { Save } from '../../src/core/save.ts';
import { startGame } from '../support/game.ts';

const start = (change?: (s: Save) => void) => {
  const { game, walk } = startGame({ change });
  /** Tới bến xe của cảnh đang đứng. */
  const bus = () => walk('bus_stop');
  const enter = (lakeId: LakeId, pay: 'once' | 'forever' = 'once') => game.dispatch({ type: 'enterLake', lakeId, pay });
  const leave = () => (bus(), game.view().openPanel === 'leave' && game.dispatch({ type: 'leaveLake' }));
  return { game, bus, enter, leave };
};
const xuOf = (g: Game) => g.view().hud!.xu;
const reload = (game: Game) => startGame({ start: { kind: 'save', save: game.snapshot()! } }).game;

test('TC-T25.4: trả 50 Xu một lượt; về phố rồi vào lại thì bị hỏi phí tiếp', () => {
  const { game, bus, enter, leave } = start();
  expect(bus().events).toEqual([{ type: 'arrived', at: 'bus_stop' }]);
  expect(game.view()).toMatchObject({ phase: 'panelOpen', openPanel: 'routes', scene: 'village' });
  expect(enter('lake_deep')).toEqual({ events: [{ type: 'xuChanged', delta: -50 }, { type: 'sceneChanged', scene: 'lake_deep' }], persist: true });
  expect(game.view()).toMatchObject({ phase: 'free', openPanel: null, scene: 'lake_deep', hud: { xu: 450, sceneName: 'Hồ Mũi Đá' } });
  leave();
  expect(game.view()).toMatchObject({ scene: 'village', hud: { xu: 450, sceneName: 'Phố' } });
  bus();
  expect(game.view().can({ type: 'enterLake', lakeId: 'lake_deep', pay: 'once' })).toEqual({ ok: true });
  expect(game.view().routes.find((r) => r.lakeId === 'lake_deep')).toEqual({ lakeId: 'lake_deep', once: 50, forever: 500, free: false, requiredRodId: null });
});

test('TC-T25.5: mở mãi 500 Xu thì các lần sau không mất phí', () => {
  const { game, bus, enter, leave } = start((s) => (s.currency.xu = 600));
  bus();
  enter('lake_deep', 'forever');
  expect(xuOf(game)).toBe(100);
  expect(game.snapshot()!.location).toEqual({ sceneId: 'lake_deep', unlockedLakes: ['lake_eco', 'lake_deep'] });
  leave();
  bus();
  expect(game.view().routes.find((r) => r.lakeId === 'lake_deep')!.free).toBe(true);
  expect(enter('lake_deep').events).toEqual([{ type: 'sceneChanged', scene: 'lake_deep' }]);
  expect(xuOf(game)).toBe(100);
});

test('TC-T25.6: thiếu Xu thì báo còn thiếu bao nhiêu và không đổi gì', () => {
  const { game, bus, enter } = start((s) => (s.currency.xu = 30));
  bus();
  expect(enter('lake_deep')).toEqual({ events: [{ type: 'rejected', command: 'enterLake', reason: 'not_enough_xu', missing: 20 }], persist: false });
  expect(game.view()).toMatchObject({ scene: 'village', openPanel: 'routes', hud: { xu: 30 } });
});

test('TC-T25.7: chưa có Cần sắt trở lên thì không vào được Hồ Tròn', () => {
  const { game, bus, enter } = start((s) => ((s.currency.xu = 9000), (s.equipment.rods = { bamboo_old: 30, bamboo_pro: 60 })));
  bus();
  for (const pay of ['once', 'forever'] as const) expect(enter('lake_moon', pay).events).toEqual([{ type: 'rejected', command: 'enterLake', reason: 'need_rod', rodId: 'iron_rod' }]);
  expect(game.view()).toMatchObject({ scene: 'village', hud: { xu: 9000 } });
});

test('cần tốt hơn Cần sắt cũng vào được Hồ Tròn, không cần đang cầm', () => {
  const { game, bus } = start((s) => ((s.currency.xu = 200), (s.equipment.rods = { bamboo_old: 30, carbon_rod: 0 })));
  bus();
  expect(game.view().can({ type: 'enterLake', lakeId: 'lake_moon', pay: 'once' })).toEqual({ ok: true });
});

test('TC-T25.8: Hồ Tròn trả 150 Xu, về phố rồi mở mãi', () => {
  const { game, bus, enter, leave } = start((s) => ((s.currency.xu = 5200), (s.equipment.rods = { bamboo_old: 30, iron_rod: 100 })));
  bus();
  enter('lake_moon');
  expect(xuOf(game)).toBe(5050);
  leave();
  bus();
  enter('lake_moon', 'forever');
  expect(xuOf(game)).toBe(50);
  leave();
  bus();
  expect(enter('lake_moon').persist).toBe(true);
  expect(game.view()).toMatchObject({ scene: 'lake_moon', openPanel: null, hud: { xu: 50 } });
});

test('TC-T25.9: Hồ Sinh Thái đi và về đều không mất Xu, về không hỏi', () => {
  const { game, bus, enter } = start();
  bus();
  expect(enter('lake_eco').events).toEqual([{ type: 'sceneChanged', scene: 'lake_eco' }]);
  expect(bus()).toEqual({ events: [{ type: 'arrived', at: 'bus_stop' }, { type: 'sceneChanged', scene: 'village' }], persist: true });
  expect(game.view()).toMatchObject({ openPanel: null, hud: { xu: 500 } });
});

test('TC-T25.13: bản lưu cũ ở lake_deep, đã mở mãi lake_moon thì giữ nguyên', () => {
  const { game, bus, enter, leave } = start((s) => ((s.location = { sceneId: 'lake_deep', unlockedLakes: ['lake_eco', 'lake_moon'] }), (s.equipment.rods = { bamboo_old: 30, iron_rod: 1 })));
  // startGame đặt cảnh trước khi gọi change, nên bản lưu đang ở lake_deep
  expect(game.view().hud!.sceneName).toBe('Hồ Mũi Đá');
  leave();
  bus();
  expect(enter('lake_moon').events).toEqual([{ type: 'sceneChanged', scene: 'lake_moon' }]);
  expect(xuOf(game)).toBe(500);
});

test('TC-T25.15: không đứng ở bến xe thì enterLake và leaveLake bị từ chối', () => {
  const { game } = start((s) => (s.currency.xu = 9000));
  for (const command of [{ type: 'enterLake', lakeId: 'lake_deep', pay: 'once' }, { type: 'leaveLake' }] as const)
    expect(game.dispatch(command).events).toEqual([{ type: 'rejected', command: command.type, reason: 'not_here' }]);
  expect(game.view()).toMatchObject({ scene: 'village', hud: { xu: 9000 } });
});

test('TC-T25.16: tải lại ngay sau khi trả vé thì ở hồ mới, không trừ lần nữa', () => {
  const { game, bus, enter } = start();
  bus();
  enter('lake_deep');
  expect(reload(game).view()).toMatchObject({ scene: 'lake_deep', openPanel: null, hud: { xu: 450 } });
});

test('TC-T25.17: dùng vé lượt thì hỏi trước khi về; mở mãi thì về luôn', () => {
  const { game, bus, enter } = start((s) => (s.currency.xu = 2000));
  bus();
  enter('lake_deep');
  bus();
  expect(game.view()).toMatchObject({ openPanel: 'leave', scene: 'lake_deep' });
  game.dispatch({ type: 'closePanel' });
  expect(game.view()).toMatchObject({ openPanel: null, scene: 'lake_deep' });
  bus();
  expect(game.dispatch({ type: 'leaveLake' })).toEqual({ events: [{ type: 'sceneChanged', scene: 'village' }], persist: true });
  bus();
  enter('lake_deep', 'forever');
  bus();
  expect(game.view()).toMatchObject({ openPanel: null, scene: 'village' });
});
