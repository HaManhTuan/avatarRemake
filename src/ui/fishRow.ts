import { fishPicture } from '../art/index.ts';
import { FISH, type Tier } from '../core/data/fish.ts';
import type { CaughtFish } from '../core/save.ts';
import { num } from './dom.ts';
import type { CatchProps } from './notices.ts';
import type { RowProps } from './panel.ts';

export const TIER_NAMES: Record<Tier, CatchProps['tier']> = { trash: 'Rác', common: 'Thường', good: 'Khá', rare: 'Hiếm', vip: 'VIP' };

/** Một con cá trong giỏ: tên, hạng, cân nặng. */
export function fishRow(fish: CaughtFish): RowProps {
  const species = FISH.find((f) => f.id === fish.speciesId)!;
  return { icon: fishPicture(species.id, 56), name: species.name, detail: `Hạng ${TIER_NAMES[species.tier]}, ${num(fish.weight)} kg` };
}
