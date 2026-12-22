import { expect, test } from 'vitest';
import { createGame, type Game } from '../../src/core/game.ts';
import { createSave, type Save } from '../../src/core/save.ts';
import type { TargetId } from '../../src/core/types.ts';

const start = (change: (s: Save) => void = () => {}) => {
  const save = createSave({ name: 'Bờm_9x', gender: 'male', outfitId: 'male1' });
  change(save);
  let now = 0;
  const game = createGame({ start: { kind: 'save', save }, clock: { mono: () => now, wall: () => 0 }, rng: () => 0.5 });
  const go = (to: TargetId) => {
    game.dispatch({ type: 'walkTo', to });
    now += 60_000;
    return game.tick();
  };
  return { game, go };
};
const xuOf = (g: Game) => g.view().hud!.xu;

test('Hồ Sinh Thái vào thẳng, không hỏi phí', () => {
  const { game, go } = start();
  expect(go('gate_lake_eco')).toEqual({ events: [{ type: 'arrived', at: 'gate_lake_eco' }, { type: 'sceneChanged', scene: 'lake_eco' }], persist: true });
  expect(game.view()).toMatchObject({ phase: 'free', scene: 'lake_eco', openPanel: null, hud: { xu: 500, sceneName: 'Hồ Sinh Thái' } });
  expect(game.snapshot()!.location.sceneId).toBe('lake_eco');
});

test('TC-T5.4: trả 50 Xu một lần; về làng rồi vào lại thì bị hỏi phí tiếp', () => {
  const { game, go } = start();
  expect(go('gate_lake_deep')).toEqual({ events: [{ type: 'arrived', at: 'gate_lake_deep' }], persist: false });
  expect(game.view()).toMatchObject({ phase: 'panelOpen', openPanel: 'gate', gate: 'lake_deep', scene: 'village' });
  expect(game.dispatch({ type: 'enterLake', lakeId: 'lake_deep', pay: 'once' })).toEqual({
    events: [{ type: 'xuChanged', delta: -50 }, { type: 'sceneChanged', scene: 'lake_deep' }],
    persist: true,
  });
  expect(game.view()).toMatchObject({ phase: 'free', openPanel: null, gate: null, scene: 'lake_deep' });
  expect(xuOf(game)).toBe(450);
  go('gate_village');
  expect(game.view()).toMatchObject({ phase: 'free', scene: 'village' });
  go('gate_lake_deep');
  expect(game.view().openPanel).toBe('gate');
  expect(xuOf(game)).toBe(450);
});

test('TC-T5.5: mở mãi 500 Xu thì các lần sau không hỏi phí', () => {
  const { game, go } = start((s) => (s.currency.xu = 600));
  go('gate_lake_deep');
  game.dispatch({ type: 'enterLake', lakeId: 'lake_deep', pay: 'forever' });
  expect(xuOf(game)).toBe(100);
  expect(game.snapshot()!.location).toEqual({ sceneId: 'lake_deep', unlockedLakes: ['lake_eco', 'lake_deep'] });
  go('gate_village');
  go('gate_lake_deep');
  expect(game.view()).toMatchObject({ scene: 'lake_deep', openPanel: null, hud: { xu: 100 } });
});

test('TC-T5.6: thiếu Xu thì báo còn thiếu bao nhiêu và không đổi gì', () => {
  const { game, go } = start((s) => (s.currency.xu = 30));
  go('gate_lake_deep');
  const enter = { type: 'enterLake', lakeId: 'lake_deep', pay: 'once' } as const;
  expect(game.view().can(enter)).toEqual({ ok: false, reason: 'not_enough_xu', missing: 20 });
  expect(game.dispatch(enter)).toEqual({ events: [{ type: 'rejected', command: 'enterLake', reason: 'not_enough_xu', missing: 20 }], persist: false });
  expect(game.view()).toMatchObject({ scene: 'village', openPanel: 'gate', hud: { xu: 30 } });
});

test('TC-T5.7: chưa có Cần sắt trở lên thì không vào được Hồ Nguyệt Quang', () => {
  const { game, go } = start((s) => ((s.currency.xu = 9000), (s.equipment.rods = { bamboo_old: 30, bamboo_pro: 60 })));
  go('gate_lake_moon');
  for (const pay of ['once', 'forever'] as const)
    expect(game.dispatch({ type: 'enterLake', lakeId: 'lake_moon', pay }).events).toEqual([{ type: 'rejected', command: 'enterLake', reason: 'need_rod', rodId: 'iron_rod' }]);
  expect(game.view()).toMatchObject({ scene: 'village', hud: { xu: 9000 } });
});

test('cần tốt hơn Cần sắt cũng vào được Hồ Nguyệt Quang, không cần đang cầm', () => {
  const { game, go } = start((s) => ((s.currency.xu = 200), (s.equipment.rods = { bamboo_old: 30, carbon_rod: 0 })));
  go('gate_lake_moon');
  expect(game.view().can({ type: 'enterLake', lakeId: 'lake_moon', pay: 'once' })).toEqual({ ok: true });
});

test('TC-T5.8: Hồ Nguyệt Quang trả 150 Xu, về làng rồi mở mãi', () => {
  const { game, go } = start((s) => ((s.currency.xu = 5200), (s.equipment.rods = { bamboo_old: 30, iron_rod: 100 })));
  go('gate_lake_moon');
  game.dispatch({ type: 'enterLake', lakeId: 'lake_moon', pay: 'once' });
  expect(xuOf(game)).toBe(5050);
  go('gate_village');
  go('gate_lake_moon');
  game.dispatch({ type: 'enterLake', lakeId: 'lake_moon', pay: 'forever' });
  expect(xuOf(game)).toBe(50);
  go('gate_village');
  go('gate_lake_moon');
  expect(game.view()).toMatchObject({ scene: 'lake_moon', openPanel: null, hud: { xu: 50 } });
});

test('chỉ trả phí được khi bảng của đúng cổng đó đang mở', () => {
  const { game, go } = start((s) => (s.currency.xu = 9000));
  const enter = { type: 'enterLake', lakeId: 'lake_deep', pay: 'once' } as const;
  expect(game.view().can(enter)).toEqual({ ok: false, reason: 'not_here' });
  go('gate_lake_moon');
  expect(game.view().can(enter)).toEqual({ ok: false, reason: 'not_here' });
  game.dispatch({ type: 'closePanel' });
  expect(game.view()).toMatchObject({ phase: 'free', openPanel: null, gate: null, scene: 'village' });
});
