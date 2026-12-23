import { expect, test } from 'vitest';
import { START_XU } from '../../src/core/data/limits.ts';
import { LAKES } from '../../src/core/data/lakes.ts';
import { QUEST_BONUS, QUEST_REWARD, QUESTS_PER_DAY } from '../../src/core/data/quests.ts';
import { RODS } from '../../src/core/data/rods.ts';
import { seededRng } from '../../src/core/rng.ts';
import { newSave } from '../support/game.ts';
import { buyEverything, createPlayer, GOALS } from './player.ts';

const GAMES = 1500;

test('mục tiêu mua đủ mọi cần và mọi hồ, đúng giá, rẻ trước', () => {
  const wanted = [...RODS.map((r) => ({ price: r.price, rodId: r.id })), ...LAKES.map((l) => ({ price: l.unlockPrice, lakeId: l.id }))].filter((g) => g.price);
  expect(GOALS).toHaveLength(wanted.length);
  expect(GOALS).toEqual(expect.arrayContaining(wanted));
  expect(GOALS.map((g) => g.price)).toEqual(GOALS.map((g) => g.price).sort((a, b) => a - b));
});

for (const [winRate, seconds] of [[0.85, 18], [0.6, 25]] as const) {
  test(`TC-T21.2: thắng ${winRate * 100}%, ${seconds} giây mỗi lượt: trung vị 90–190 phút`, () => {
    const minutes = Array.from({ length: GAMES }, (_, i) => {
      const rng = seededRng(i + 1);
      const save = newSave((s) => void (s.currency.xu = START_XU + QUESTS_PER_DAY * QUEST_REWARD + QUEST_BONUS));
      return (buyEverything(createPlayer(save, rng), rng, winRate) * seconds) / 60;
    }).sort((a, b) => a - b);
    const at = (part: number) => Math.round(minutes[Math.floor(GAMES * part)]!);
    console.log(`thắng ${winRate * 100}%: p10 ${at(0.1)}, trung vị ${at(0.5)}, p90 ${at(0.9)} phút`);
    expect(at(0.5)).toBeGreaterThanOrEqual(90);
    expect(at(0.5)).toBeLessThanOrEqual(190);
  });
}
