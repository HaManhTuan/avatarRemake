import { type BaitId, BAITS } from './data/baits.ts';
import { type RodId, RODS } from './data/rods.ts';
import type { Save } from './save.ts';
import type { Allowed, RepairOffer } from './types.ts';

/** BR14: Cần tre hỏng mà có dưới chừng này Xu thì được sửa miễn phí chừng này điểm. */
const FREE_REPAIR = { below: 10, points: 10 };

export const rodOf = (id: RodId) => RODS.find((r) => r.id === id)!;
export const packPriceOf = (id: BaitId): number | null => BAITS.find((b) => b.id === id)!.packPrice;

/** Đủ Xu thì được, không thì báo còn thiếu bao nhiêu. */
export const afford = (save: Save, price: number): Allowed =>
  price > save.currency.xu ? { ok: false, reason: 'not_enough_xu', missing: price - save.currency.xu } : { ok: true };

export const checkOwned = (save: Save, rodId: RodId): Allowed => (save.equipment.rods[rodId] === undefined ? { ok: false, reason: 'need_rod', rodId } : { ok: true });

export const checkBuyRod = (save: Save, rodId: RodId): Allowed =>
  checkOwned(save, rodId).ok ? { ok: false, reason: 'already_owned' } : afford(save, rodOf(rodId).price);

/** Mồi cơm không bán, chỉ xin được khi hết. */
export function checkBuyBait(save: Save, baitId: BaitId): Allowed {
  const price = packPriceOf(baitId);
  return price === null ? { ok: false, reason: 'not_here' } : afford(save, price);
}

/** Lần sửa kế tiếp của một cần đã có (BR14): sửa hết, hoặc số điểm đủ tiền. */
export function repairOf(save: Save, rodId: RodId): RepairOffer {
  const { maxDurability, repairPrice } = rodOf(rodId);
  const { xu } = save.currency;
  const left = save.equipment.rods[rodId]!;
  if (rodId === 'bamboo_old' && left === 0 && xu < FREE_REPAIR.below) return { rodId, points: FREE_REPAIR.points, price: 0, free: true };
  const points = Math.min(maxDurability - left, Math.floor(xu / repairPrice));
  return { rodId, points, price: points * repairPrice, free: false };
}

export const repairsOf = (save: Save): RepairOffer[] => RODS.filter((r) => checkOwned(save, r.id).ok).map((r) => repairOf(save, r.id));

export function checkRepair(save: Save, rodId: RodId): Allowed {
  const owned = checkOwned(save, rodId);
  if (!owned.ok) return owned;
  const { maxDurability, repairPrice } = rodOf(rodId);
  if (save.equipment.rods[rodId] === maxDurability) return { ok: false, reason: 'nothing_to_repair' };
  return repairOf(save, rodId).points ? { ok: true } : afford(save, repairPrice);
}
