// Dòng cần và mồi dùng chung cho cửa hàng và Hành trang, để hai nơi nói cùng một kiểu.
import type { Bait } from '../core/data/baits.ts';
import type { Rod } from '../core/data/rods.ts';
import type { Command, GameView } from '../core/types.ts';
import { num } from './dom.ts';
import type { RowAction } from './panel.ts';
import { blockedText } from './reason.ts';

export const rodDetail = (r: Rod) =>
  [`Bền ${r.maxDurability}`, r.extraMs && `thêm ${num(r.extraMs / 1000)} giây`, r.rareBonusPct && `cá hiếm +${r.rareBonusPct}%`].filter(Boolean).join(', ');
export const baitDetail = (b: Bait, count: number) =>
  [`Còn ${num(count)}`, b.waitCutPct && `chờ nhanh hơn ${b.waitCutPct}%`, b.rareBonusPct && `cá hiếm +${b.rareBonusPct}%`].filter(Boolean).join(', ');

/** Nút gửi một lệnh; không được phép thì mờ và ghi lý do. */
export const commandButton =
  (view: GameView, send: (command: Command) => void) =>
  (command: Command, label: string): RowAction => {
    const allowed = view.can(command);
    return { label, onClick: () => send(command), disabled: !allowed.ok, blocked: blockedText(allowed) };
  };
