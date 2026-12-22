import type { LakeId } from './lakes.ts';

export const TIERS = ['trash', 'common', 'good', 'rare', 'vip'] as const;
export type Tier = (typeof TIERS)[number];

export interface FishSpecies {
  id: string;
  name: string;
  tier: Tier;
  /** Số mũi tên và thời gian cơ bản của QTE. */
  keys: number;
  timeMs: number;
  minKg: number;
  maxKg: number;
  basePrice: number;
  lakes: readonly LakeId[];
}

const ECO = 'lake_eco', DEEP = 'lake_deep', MOON = 'lake_moon';
const ALL = [ECO, DEEP, MOON] as const;
const f = (
  id: string, name: string, tier: Tier, keys: number, timeMs: number, minKg: number, maxKg: number, basePrice: number, lakes: readonly LakeId[],
): FishSpecies => ({ id, name, tier, keys, timeMs, minKg, maxKg, basePrice, lakes });

/** Bảng cá (BR4). */
export const FISH: readonly FishSpecies[] = [
  f('boot', 'Giày cũ', 'trash', 3, 4500, 0.5, 1.2, 5, ALL),
  f('old_can', 'Lon nước cũ', 'trash', 3, 4500, 0.1, 0.4, 3, ALL),
  f('ca_ro', 'Cá rô đồng', 'common', 3, 4200, 0.3, 1.1, 35, [ECO]),
  f('ca_chep', 'Cá chép vàng', 'common', 4, 4800, 0.8, 2.5, 60, ALL),
  f('ca_dieu_hong', 'Cá diêu hồng', 'common', 4, 4700, 0.6, 2, 70, [DEEP, MOON]),
  f('ca_loc', 'Cá lóc bông', 'good', 4, 4500, 1.2, 3.8, 120, [ECO, DEEP]),
  f('ca_tre', 'Cá trê phi', 'good', 5, 5200, 1.5, 4.2, 155, ALL),
  f('ca_chim', 'Cá chim', 'good', 5, 5000, 1, 3.5, 175, [DEEP, MOON]),
  f('ca_lang', 'Cá lăng', 'good', 5, 5000, 2, 6, 190, [MOON]),
  f('ca_map', 'Cá mập con', 'rare', 6, 5600, 5, 14, 450, ALL),
  f('ca_tam', 'Cá tầm', 'rare', 6, 5600, 6, 18, 520, [DEEP, MOON]),
  f('ca_ho', 'Cá hô khổng lồ', 'rare', 7, 6000, 10, 30, 680, [MOON]),
  f('ca_rong', 'Cá rồng huyết long', 'vip', 7, 6000, 3.5, 9.5, 1100, [DEEP]),
  f('ca_vang_vip', 'Cá Koi Hoàng Kim', 'vip', 8, 6400, 4, 11, 1800, [DEEP, MOON]),
  f('ca_hai_tuong', 'Cá hải tượng', 'vip', 8, 6300, 15, 40, 2400, [MOON]),
  f('ca_than', 'Cá thần Nguyệt Quang', 'vip', 9, 6800, 5, 15, 3500, [MOON]),
];

/** Các loài của một hạng ở một hồ, theo giá tăng dần (BR9). */
export function fishIn(lake: LakeId, tier: Tier): FishSpecies[] {
  return FISH.filter((x) => x.tier === tier && x.lakes.includes(lake)).sort((a, b) => a.basePrice - b.basePrice);
}
