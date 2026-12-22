import { RODS } from '../core/data/rods.ts';
import type { Allowed } from '../core/types.ts';
import { xu } from './dom.ts';

/** Chữ ghi dưới nút mờ. Lý do không cần giải thích thì trả `undefined`. */
export function blockedText(a: Allowed): string | undefined {
  if (a.ok) return undefined;
  if (a.reason === 'need_rod') return `Phải có ${RODS.find((r) => r.id === a.rodId)!.name} trở lên`;
  return a.missing ? `Thiếu ${xu(a.missing)}` : undefined;
}
