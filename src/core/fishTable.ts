// Chọn cá và định giá (BR8, BR9, BR15). Không nhận chỗ câu và giờ trong ngày, nên tỉ lệ không thể lệch theo chúng.
import { BAITS, type BaitId } from './data/baits.ts';
import { type FishSpecies, fishIn, TIERS, type Tier } from './data/fish.ts';
import { LAKES, type LakeId } from './data/lakes.ts';
import { RODS, type RodId } from './data/rods.ts';
import { pickIndex, type Rng, uniform } from './rng.ts';
import type { CaughtFish } from './save.ts';

/** Tỉ lệ từng hạng, tính bằng phần trăm: Hiếm và VIP được nhân lên, các hạng còn lại giảm theo cùng một hệ số. */
export function tierRates(lakeId: LakeId, rodId: RodId, baitId: BaitId): Record<Tier, number> {
  const { rates } = LAKES.find((l) => l.id === lakeId)!;
  const boost = 1 + (RODS.find((r) => r.id === rodId)!.rareBonusPct + BAITS.find((b) => b.id === baitId)!.rareBonusPct) / 100;
  const rare = rates.rare * boost;
  const vip = rates.vip * boost;
  const rest = (100 - rare - vip) / (rates.trash + rates.common + rates.good);
  return { trash: rates.trash * rest, common: rates.common * rest, good: rates.good * rest, rare, vip };
}

/** Phần chia trong một hạng theo số loài, loài rẻ trước. */
const SHARES: Record<number, number[]> = { 1: [1], 2: [0.7, 0.3], 3: [0.6, 0.3, 0.1] };

export function speciesOdds(lakeId: LakeId, rodId: RodId, baitId: BaitId): { fish: FishSpecies; pct: number }[] {
  const rates = tierRates(lakeId, rodId, baitId);
  return TIERS.flatMap((tier) => {
    const list = fishIn(lakeId, tier);
    return list.map((fish, i) => ({ fish, pct: rates[tier] * SHARES[list.length]![i]! }));
  });
}

export const priceOf = (fish: FishSpecies, kg: number): number => Math.round(fish.basePrice * (0.5 + (kg - fish.minKg) / (fish.maxKg - fish.minKg)));
export const weigh = (rng: Rng, fish: FishSpecies): number => Math.round(uniform(rng, fish.minKg, fish.maxKg) * 100) / 100;

/** Con cá cắn câu: loài, cân nặng và giá chốt ngay lúc này. */
export function pickFish(rng: Rng, lakeId: LakeId, rodId: RodId, baitId: BaitId): CaughtFish {
  const odds = speciesOdds(lakeId, rodId, baitId);
  const { fish } = odds[pickIndex(rng, odds.map((o) => o.pct))]!;
  const weight = weigh(rng, fish);
  return { speciesId: fish.id, weight, value: priceOf(fish, weight) };
}
