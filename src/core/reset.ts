import { isFree } from './lakes.ts';
import { type Carry, carryOf, createSave, type Save } from './save.ts';

/** Phần giữ lại khi chơi lại từ đầu (BR17). Hồ chỉ định sẽ không còn mở thì đổi thành Hồ Sinh Thái, giữ số đếm. */
export function carryForReset(save: Save): Carry {
  const carry = carryOf(save);
  const fresh = createSave(save.profile);
  for (const q of carry.quests.items) if (q.lakeId && !isFree(fresh, q.lakeId)) q.lakeId = 'lake_eco';
  return carry;
}
