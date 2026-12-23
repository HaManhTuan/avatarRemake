import { expect, test } from 'vitest';
import { QUESTS } from '../../src/core/data/quests.ts';
import { carryForReset } from '../../src/core/reset.ts';
import type { Quest, Save } from '../../src/core/save.ts';
import { newSave, startGame } from '../support/game.ts';
import { turnGame } from '../support/turn.ts';

const days = { '2026-12-20': { sessions: 2, activeSeconds: 900, casts: 12 } };
const lakeQuest: Quest = { type: 'catch_at_lake', target: 5, progress: 3, rewarded: false, lakeId: 'lake_moon' };
const rich = (s: Save) => {
  s.currency.xu = 9000;
  s.location = { sceneId: 'lake_moon', unlockedLakes: ['lake_eco', 'lake_moon'] };
  s.records = { totalCaught: 40, totalMissed: 3, heaviestFishKg: 12 };
  s.telemetry = { days, lastInputAt: 5, sessionDay: '2026-12-20' };
  s.settings = { muted: true, guideSeen: true };
  s.quests.items = [{ type: 'catch_any', target: QUESTS[0].target, progress: 10, rewarded: true }, lakeQuest];
  s.quests.bonusPaid = false;
};

test('TC-T14.4 (AC-FR22.1): chơi lại thì về màn tạo nhân vật, giữ nhiệm vụ, thống kê và cài đặt', () => {
  const { game } = startGame({ change: rich });
  const { events } = game.dispatch({ type: 'reset' });
  const carry = carryForReset(newSave(rich));
  expect(events).toEqual([{ type: 'resetDone', carry }]);
  expect(game.snapshot()).toBeNull();
  expect(game.view()).toMatchObject({ phase: 'noProfile', scene: 'village', player: null, openPanel: null, settings: { muted: true } });
  game.dispatch({ type: 'createProfile', name: 'Bống', gender: 'female', outfitId: 'female1' });
  const save = game.snapshot()!;
  expect(save).toMatchObject({ currency: { xu: 500 }, records: { totalCaught: 0, totalMissed: 0, heaviestFishKg: 0 }, telemetry: { days }, settings: { muted: true, guideSeen: false } });
  expect(save.location).toEqual({ sceneId: 'village', unlockedLakes: ['lake_eco'] });
  expect(save.quests.items[0]).toMatchObject({ progress: 10, rewarded: true });
});

test('TC-T14.6 (AC-FR22.3): hồ chỉ định không còn mở thì đổi thành Hồ Sinh Thái, vẫn 3/5', () => {
  const save = newSave(rich);
  expect(carryForReset(save).quests.items[1]).toEqual({ ...lakeQuest, lakeId: 'lake_eco' });
  // chỉ tính, không đụng tới ván đang chơi
  expect(save.quests.items[1]).toEqual(lakeQuest);
});

test('đang trong lượt câu thì không chơi lại được', () => {
  const t = turnGame();
  t.game.dispatch({ type: 'cast' });
  expect(t.game.dispatch({ type: 'reset' }).events).toEqual([{ type: 'rejected', command: 'reset', reason: 'busy' }]);
  expect(t.game.snapshot()).not.toBeNull();
});

test('đang ngồi nghỉ mà chơi lại thì nhân vật mới không ngồi sẵn', () => {
  const { game, walk } = startGame({ scene: 'lake_eco' });
  walk('tree');
  game.dispatch({ type: 'reset' });
  game.dispatch({ type: 'createProfile', name: 'Bống', gender: 'female', outfitId: 'female1' });
  expect(game.view().phase).toBe('free');
});
