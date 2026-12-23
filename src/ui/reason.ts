import { RODS } from '../core/data/rods.ts';
import type { Allowed, RejectReason, SpotHint } from '../core/types.ts';
import { xu } from './dom.ts';

const HINTS: Record<SpotHint, string> = {
  shore: 'Ra sát mép nước để câu',
  shore_or_bridge: 'Ra sát mép nước hoặc lên cầu',
  cape: 'Ra mũi đá để câu',
  bus: 'Ra bến xe để tới hồ',
};
const TEXTS: Partial<Record<RejectReason, string>> = {
  basket_full: 'Giỏ đầy, bán cho Thương Lái',
  rod_broken: 'Cần gãy, sửa ở Lão Ngư',
  no_stamina: 'Hết sức: ăn uống hoặc ngồi nghỉ',
  no_bait: 'Hết mồi: đổi mồi hoặc mua thêm',
  nothing_to_repair: 'Còn nguyên',
  rice_not_empty: 'Hết mồi cơm mới xin được',
  basket_empty: 'Giỏ chưa có cá',
  bag_full: 'Túi đầy',
  panel_open: 'Đóng bảng để câu tiếp',
};

/** Chữ ghi dưới nút mờ. Lý do không cần giải thích thì trả `undefined`. */
export function blockedText(a: Allowed): string | undefined {
  if (a.ok) return undefined;
  if (a.reason === 'need_rod') return `Phải có ${RODS.find((r) => r.id === a.rodId)!.name} trở lên`;
  if (a.hint) return HINTS[a.hint];
  return a.missing ? `Thiếu ${xu(a.missing)}` : TEXTS[a.reason];
}
