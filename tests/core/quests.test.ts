import { expect, test } from 'vitest';
import { QUESTS, type QuestType } from '../../src/core/data/quests.ts';
import { createGame } from '../../src/core/game.ts';
import { dayOf } from '../../src/core/clock.ts';
import { advance, deedsOfCatch, rollQuests } from '../../src/core/quests.ts';
import { seededRng } from '../../src/core/rng.ts';
import type { Quest, Save } from '../../src/core/save.ts';
import { newSave, startGame } from '../support/game.ts';
import { turnGame } from '../support/turn.ts';

const quest = (type: QuestType, progress = 0, more: Partial<Quest> = {}): Quest => ({ type, target: QUESTS.find((q) => q.type === type)!.target, progress, rewarded: false, ...more });
const done = (type: QuestType) => quest(type, QUESTS.find((q) => q.type === type)!.target, { rewarded: true });
/** Đồng hồ máy của `startGame` đứng ở mốc 0. */
const today = dayOf(0);
const given = (...items: Quest[]) => (s: Save) => void (s.quests = { date: today, items, bonusPaid: false });
/** Thắng một lượt câu, bấm sai `wrong` lần trước. */
function win(t: ReturnType<typeof turnGame>, wrong = 0) {
  t.hook();
  for (let i = 0; i < wrong; i++) t.press('down');
  let last = t.press('up');
  while (t.game.view().phase === 'qte') last = t.press('up');
  expect(t.game.view().result!.outcome).toBe('won');
  t.wait(1500);
  return last;
}

test('TC-T13.1 (AC-FR18.1): câu con thứ 10 thì tự cộng 100 Xu', () => {
  const t = turnGame(given(quest('catch_any', 9), quest('catch_rare'), quest('sell_xu')));
  const { events, persist } = win(t);
  expect(events.slice(-3)).toEqual([{ type: 'questProgress', index: 0 }, { type: 'questDone', index: 0, reward: 100 }, { type: 'xuChanged', delta: 100 }]);
  expect(persist).toBe(true);
  expect(t.game.view()).toMatchObject({ hud: { xu: 600 }, quests: { items: [{ progress: 10, rewarded: true }, {}, {}] } });
  // câu thêm không thưởng lần nữa
  win(t);
  expect(t.game.view().hud!.xu).toBe(600);
});

test('TC-T13.2 (AC-FR18.2): xong việc thứ 3 thì thêm 200 Xu, chỉ một lần', () => {
  const save = newSave(given(done('catch_any'), done('catch_good'), quest('sell_xu', 400)));
  expect(advance(save, { sell_xu: 100 })).toEqual([
    { type: 'questProgress', index: 2 },
    { type: 'questDone', index: 2, reward: 100, bonus: 200 },
    { type: 'xuChanged', delta: 300 },
  ]);
  expect(save).toMatchObject({ currency: { xu: 800 }, quests: { bonusPaid: true } });
  expect(advance(save, { sell_xu: 100, catch_any: 1 })).toEqual([]);
});

/** Game có đồng hồ máy chỉnh được, đang đứng trên cầu và sắp thắng một lượt. */
function nearMidnight(items: Quest[]) {
  const clock = { mono: 0, wall: new Date(2026, 11, 22, 23, 59).getTime() };
  const rng = { value: 0.5 };
  const save = newSave((s) => ((s.location.sceneId = 'lake_eco'), (s.quests = { date: '2026-12-22', items, bonusPaid: false })));
  const game = createGame({ start: { kind: 'save', save }, clock: { mono: () => clock.mono, wall: () => clock.wall }, rng: () => rng.value });
  const wait = (ms: number) => ((clock.mono += ms), game.tick());
  return { game, clock, rng, wait };
}

test('TC-T13.3 (AC-FR18.3): qua 0 giờ thì bỏ việc cũ, không thưởng, có 3 việc mới và lưu ngay', () => {
  const { game, clock } = nearMidnight([quest('catch_any', 9), quest('catch_good', 2), done('sell_xu')]);
  expect(game.tick()).toEqual({ events: [], persist: false });
  clock.wall = new Date(2026, 11, 23, 0, 0).getTime();
  expect(game.tick()).toEqual({ events: [{ type: 'questsRolled' }], persist: true });
  expect(game.view().hud!.xu).toBe(500);
  expect(game.snapshot()!.quests).toMatchObject({ date: '2026-12-23', bonusPaid: false });
  expect(game.view().quests.items.map((q) => [q.progress, q.rewarded])).toEqual(Array(3).fill([0, false]));
});

test('TC-T13.10 (AC-FR18.5): qua 0 giờ giữa lượt câu thì cá tính cho việc mới', () => {
  const { game, clock, rng, wait } = nearMidnight([quest('catch_any', 9), quest('catch_rare'), quest('sell_xu')]);
  game.dispatch({ type: 'walkTo', to: { x: 240, y: 143 } });
  wait(60_000);
  game.dispatch({ type: 'cast' });
  while (game.view().phase === 'waiting') wait(10);
  rng.value = 0;
  game.dispatch({ type: 'hook' });
  for (let i = game.view().qte!.keys.length; i > 1; i--) game.dispatch({ type: 'qteKey', key: 'up' });
  clock.wall = new Date(2026, 11, 23, 0, 0).getTime();
  // rng bằng 0 nên việc đầu tiên bốc được là "câu 10 con"
  const { events } = game.dispatch({ type: 'qteKey', key: 'up' });
  expect(events.map((e) => e.type)).not.toContain('questDone');
  expect(game.view()).toMatchObject({ hud: { xu: 500 }, quests: { items: [{ type: 'catch_any', progress: 1, rewarded: false }, {}, {}] } });
});

const rolls = (days: number, unlocked: Save['location']['unlockedLakes']) => {
  const rng = seededRng(7);
  const save = newSave((s) => (s.location.unlockedLakes = unlocked));
  return Array.from({ length: days }, () => rollQuests(save, rng));
};
const lakesIn = (days: Quest[][]) => new Set(days.flat().flatMap((q) => q.lakeId ?? []));

test('TC-T13.4 (AC-FR18.4): chưa mở mãi hồ nào thì hồ chỉ định luôn là Hồ Sinh Thái', () => {
  expect([...lakesIn(rolls(1000, ['lake_eco']))]).toEqual(['lake_eco']);
});

test('hồ trả phí đã mở mãi thì được chỉ định, hồ chưa mở thì không', () => {
  expect([...lakesIn(rolls(1000, ['lake_eco', 'lake_moon']))].sort()).toEqual(['lake_eco', 'lake_moon']);
});

test('TC-T13.14: 1.000 ngày, ngày nào 3 việc cũng khác nhau; đủ 6 loại đều có lúc được bốc', () => {
  const days = rolls(1000, ['lake_eco']);
  for (const items of days) expect(new Set(items.map((q) => q.type)).size).toBe(3);
  expect(new Set(days.flat().map((q) => q.type)).size).toBe(6);
});

/** Tiến độ sau từng con cá, ở Hồ Sinh Thái. */
function after(item: Quest, ...species: string[]) {
  const save = newSave((s) => ((s.location.sceneId = 'lake_eco'), given(item)(s)));
  const progress = species.map((id) => (advance(save, deedsOfCatch(id, false)), save.quests.items[0]!.progress));
  // việc nào đủ số ở con cuối thì được thưởng ngay
  expect(save.quests.items[0]!.rewarded).toBe(true);
  return progress;
}
test('TC-T13.5: chỉ cá Khá được tính vào việc "3 con Khá"', () => {
  expect(after(quest('catch_good'), 'ca_loc', 'ca_tre', 'ca_ro', 'ca_loc')).toEqual([1, 2, 2, 3]);
});
test('TC-T13.6: câu 1 con VIP hoặc Hiếm thì xong việc "1 con Hiếm hoặc VIP"', () => {
  expect(after(quest('catch_rare'), 'ca_vang_vip')).toEqual([1]);
  expect(after(quest('catch_rare'), 'ca_tre', 'ca_map')).toEqual([0, 1]);
});
test('TC-T13.15: rác tính là 1 con', () => {
  expect(after(quest('catch_any', 9), 'old_can')).toEqual([10]);
});

test('TC-T13.7 (AC-FR18.7): bán 300 rồi 250 Xu thì xong; tiền thưởng không tính là tiền bán', () => {
  const fish = (value: number) => ({ speciesId: 'ca_map', weight: 9.5, value });
  const { game, walk } = startGame({ scene: 'lake_eco', change: (s) => (given(quest('catch_any', 9), quest('catch_rare'), quest('sell_xu'))(s), (s.basket = [fish(300), fish(250)])) });
  walk('fish_shop');
  game.dispatch({ type: 'sellFish', index: 0 });
  expect(game.view().quests.items[2]!.progress).toBe(300);
  const { events } = game.dispatch({ type: 'sellFish', index: 0 });
  expect(events).toContainEqual({ type: 'questDone', index: 2, reward: 100 });
  expect(game.view().hud!.xu).toBe(500 + 550 + 100);

  // thưởng 100 Xu của việc câu cá không cộng vào việc bán cá
  const t = turnGame(given(quest('catch_any', 9), quest('catch_rare'), quest('sell_xu', 450)));
  win(t);
  expect(t.game.view()).toMatchObject({ hud: { xu: 600 }, quests: { items: [{ rewarded: true }, {}, { progress: 450 }] } });
});

test('mua đồ không làm giảm tiến độ bán cá', () => {
  const { game, walk } = startGame({ scene: 'lake_eco', change: given(quest('sell_xu', 100), quest('catch_any'), quest('catch_good')) });
  walk('food_shop');
  game.dispatch({ type: 'buyFood', foodId: 'bread', use: 'now' });
  expect(game.view().quests.items[0]!.progress).toBe(100);
});

test('TC-T13.8: câu ở hồ khác không tính vào việc của Hồ Sinh Thái', () => {
  const save = newSave(given(quest('catch_at_lake', 0, { lakeId: 'lake_eco' })));
  for (const scene of ['lake_eco', 'lake_eco', 'lake_deep', 'lake_eco', 'lake_eco'] as const) {
    save.location.sceneId = scene;
    advance(save, deedsOfCatch('ca_chep', false));
  }
  expect(save.quests.items[0]!.progress).toBe(4);
});

test('TC-T13.11, TC-T13.13: chỉ tính lần thắng không sai phím, xong đúng ở lần thứ 5', () => {
  const t = turnGame((s) => (given(quest('perfect_qte', 3), quest('catch_rare'), quest('sell_xu'))(s), (s.equipment.baits.rice = 20)));
  const progress = () => t.game.view().quests.items[0]!;
  win(t, 1);
  expect(progress()).toMatchObject({ progress: 3 });
  win(t);
  expect(progress()).toMatchObject({ progress: 4, rewarded: false });
  win(t);
  expect(progress()).toMatchObject({ progress: 5, rewarded: true });
});

test('đang mệt, bấm phím cuối rồi ẩn tab lâu hơn cả phần hiện kết quả: con cá vẫn vào giỏ và được tính', () => {
  const t = turnGame((s) => (given(quest('perfect_qte', 3), quest('catch_any', 9), quest('sell_xu'))(s), (s.stats.stamina = 20)));
  t.hook();
  for (const key of t.game.view().qte!.keys) t.press(key);
  const { events } = t.wait(5000);
  expect(events.map((e) => e.type)).toEqual(expect.arrayContaining(['turnEnded', 'questDone']));
  expect(t.game.view()).toMatchObject({ phase: 'free', basket: [{}], quests: { items: [{ progress: 4 }, { progress: 10, rewarded: true }, {}] } });
});

test('TC-T13.12 (AC-FR18.6): mở lại cùng ngày thì vẫn 3 việc đó, không thưởng lần hai', () => {
  const { game } = startGame({ change: (s) => (s.quests.date = '') });
  expect(game.tick()).toEqual({ events: [{ type: 'questsRolled' }], persist: true });
  const save = game.snapshot()!;
  expect(save.quests).toMatchObject({ date: today });
  expect(save.quests.items).toHaveLength(3);
  const again = startGame({ start: { kind: 'save', save }, rng: () => 0.9 });
  expect(again.game.tick()).toEqual({ events: [], persist: false });
  expect(again.game.snapshot()).toEqual(save);
});

test('chưa có nhân vật thì chưa bốc; tạo xong thì có việc ngay ở nhịp kế tiếp', () => {
  const { game } = startGame({ start: { kind: 'empty', carry: null } });
  expect(game.tick()).toEqual({ events: [], persist: false });
  game.dispatch({ type: 'createProfile', name: 'Bờm', gender: 'male', outfitId: 'male1' });
  expect(game.tick()).toEqual({ events: [{ type: 'questsRolled' }], persist: true });
});
