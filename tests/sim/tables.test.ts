import { expect, test } from 'vitest';
import { FISH, fishIn, type Tier, TIERS } from '../../src/core/data/fish.ts';
import { FOODS } from '../../src/core/data/foods.ts';
import { type LakeId, LAKES } from '../../src/core/data/lakes.ts';
import { LOW_STAT, STAT_MAX, START_XU } from '../../src/core/data/limits.ts';
import { QUEST_BONUS, QUEST_REWARD, QUESTS_PER_DAY } from '../../src/core/data/quests.ts';
import { RODS } from '../../src/core/data/rods.ts';
import { pickIndex, type Rng, seededRng, uniform } from '../../src/core/rng.ts';

/**
 * Mô phỏng nhanh NFR6, chỉ dùng bảng số. T21 chạy lại trên luật thật.
 * Giả định theo TC-T21.2: mồi cơm, luôn sửa cần, ăn để thể lực không dưới 25, 500 Xu nhiệm vụ của 1 ngày,
 * mua thứ rẻ trước, câu ở hồ tốt nhất đã mở mãi.
 */
const GOALS = [
  ...RODS.filter((r) => r.price > 0).map((r) => ({ price: r.price, rod: r, lake: undefined })),
  ...LAKES.filter((l) => l.unlockPrice > 0).map((l) => ({ price: l.unlockPrice, rod: undefined, lake: l })),
].sort((a, b) => a.price - b.price || (a.rod ? -1 : 1));
const SHARE = [[], [1], [0.7, 0.3], [0.6, 0.3, 0.1]];
const WEAR: Record<Tier, [durability: number, stamina: number]> = { trash: [1, 4], common: [1, 4], good: [1, 6], rare: [2, 9], vip: [2, 9] };
const DRINK = FOODS.reduce((a, b) => (a.price / a.stamina <= b.price / b.stamina ? a : b));
const POOL = Object.fromEntries(LAKES.map((l) => [l.id, TIERS.map((t) => fishIn(l.id, t))])) as Record<LakeId, (typeof FISH)[number][][]>;

function minutesToBuyAll(rng: Rng, winRate: number, secondsPerTurn: number): number {
  let xu = START_XU + QUESTS_PER_DAY * QUEST_REWARD + QUEST_BONUS;
  let stamina = STAT_MAX;
  let turns = 0;
  let rod: (typeof RODS)[number] = RODS[0];
  let lake: (typeof LAKES)[number] = LAKES[0];
  for (const goal of GOALS) {
    // chừa đủ Xu cho một lần ăn, để mua xong vẫn câu tiếp được
    while (xu < goal.price + DRINK.price) {
      const boost = 1 + rod.rareBonusPct / 100;
      const [rare, vip] = [lake.rates.rare * boost, lake.rates.vip * boost];
      const shrink = (100 - rare - vip) / (100 - lake.rates.rare - lake.rates.vip);
      const tier = pickIndex(rng, [lake.rates.trash * shrink, lake.rates.common * shrink, lake.rates.good * shrink, rare, vip]);
      const species = POOL[lake.id][tier]!;
      const fish = species[pickIndex(rng, SHARE[species.length]!)]!;
      if (rng() < winRate) xu += Math.round(fish.basePrice * uniform(rng, 0.5, 1.5));
      const [durability, tired] = WEAR[fish.tier];
      xu -= durability * rod.repairPrice;
      stamina = Math.max(0, stamina - tired);
      if (stamina < LOW_STAT) {
        xu -= DRINK.price;
        stamina = Math.min(STAT_MAX, stamina + DRINK.stamina);
      }
      turns++;
    }
    xu -= goal.price;
    if (goal.rod) rod = goal.rod;
    if (goal.lake) lake = goal.lake;
  }
  return (turns * secondsPerTurn) / 60;
}

test('TC-T3.4: trung vị thời gian mua hết nằm trong 90–190 phút', () => {
  expect(GOALS.map((g) => g.rod?.id ?? g.lake?.id)).toEqual(['bamboo_pro', 'lake_deep', 'iron_rod', 'lake_moon', 'carbon_rod', 'vip_rod']);
  for (const seed of [1, 2, 3]) {
    const rng = seededRng(seed);
    const medians = ([[0.85, 18], [0.6, 25]] as const).map(([win, seconds]) => {
      const all = Array.from({ length: 1500 }, () => minutesToBuyAll(rng, win, seconds)).sort((a, b) => a - b);
      return { win, seconds, p10: all[150]!, median: all[750]!, p90: all[1350]! };
    });
    for (const m of medians) {
      expect.soft(m.median, `thắng ${m.win * 100}%`).toBeGreaterThanOrEqual(90);
      expect.soft(m.median, `thắng ${m.win * 100}%`).toBeLessThanOrEqual(190);
    }
  }
});
