import { type LakeId, LAKES } from './data/lakes.ts';
import { RODS } from './data/rods.ts';
import type { Save } from './save.ts';
import type { Allowed, Route } from './types.ts';

export type Pay = 'once' | 'forever';

const lakeOf = (id: LakeId) => LAKES.find((l) => l.id === id)!;
export const priceOf = (id: LakeId, pay: Pay): number => (pay === 'once' ? lakeOf(id).entryFee : lakeOf(id).unlockPrice);

/** Vào thẳng, không hỏi phí. */
export const isFree = (save: Save, id: LakeId): boolean => lakeOf(id).entryFee === 0 || save.location.unlockedLakes.includes(id);

/** Số Xu phải trả cho chuyến này. */
export const costOf = (save: Save, id: LakeId, pay: Pay): number => (isFree(save, id) ? 0 : priceOf(id, pay));

export const routesOf = (save: Save): Route[] =>
  LAKES.map((l) => ({ lakeId: l.id, once: l.entryFee, forever: l.unlockPrice, free: isFree(save, l.id), requiredRodId: l.requiredRodId }));

/** Điều kiện vào hồ (BR5). Chỉ cần có cần đủ tốt trong đồ, không cần đang cầm. */
export function checkEntry(save: Save, id: LakeId, pay: Pay): Allowed {
  const rodId = lakeOf(id).requiredRodId;
  const good = RODS.slice(RODS.findIndex((r) => r.id === rodId));
  if (rodId && !good.some((r) => save.equipment.rods[r.id] !== undefined)) return { ok: false, reason: 'need_rod', rodId };
  const missing = costOf(save, id, pay) - save.currency.xu;
  return missing > 0 ? { ok: false, reason: 'not_enough_xu', missing } : { ok: true };
}
