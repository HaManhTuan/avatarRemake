// Hỏi lại trước mọi lệnh làm đổi Xu (FR32). Nút có phí nào cũng đi qua `tradeButton`, nên không cửa hàng nào bỏ sót.
import type { Command, GameView } from '../core/types.ts';
import { h, xu } from './dom.ts';
import { panel, type RowAction } from './panel.ts';
import { blockedText } from './reason.ts';

export interface Trade {
  command: Command;
  /** Câu hỏi, ví dụ "Mua Cần trúc?". */
  ask: string;
  detail: string;
  /** Hình của món; bỏ trống thì chỉ có chữ. */
  picture?: () => HTMLCanvasElement;
  /** Số Xu đổi: âm là phải trả, dương là được nhận. */
  delta: number;
  /** Chữ trên nút đồng ý. */
  verb: string;
}
export type OnAsk = (trade: Trade) => void;

/** Nút mở bảng hỏi lại; không được phép thì mờ và ghi lý do. */
export const tradeButton =
  (view: GameView, onAsk: OnAsk) =>
  (label: string, trade: Trade): RowAction => {
    const allowed = view.can(trade.command);
    return { label, onClick: () => onAsk(trade), disabled: !allowed.ok, blocked: blockedText(allowed) };
  };

/** Bảng hỏi lại (SCR17). "Thôi" được chọn sẵn: lỡ bấm Space hay Enter không mất gì. */
export function confirmTrade(view: GameView, { command, ask, detail, picture, delta, verb }: Trade, onYes: () => void, onBack: () => void): HTMLElement {
  const have = view.hud!.xu;
  const money = (name: string, amount: number, main = false) => h('div', { 'data-main': main }, h('dt', {}, name), h('dd', {}, xu(amount)));
  const el = panel(
    { title: ask, icon: 'coin', onClose: onBack, closeLabel: 'Quay lại' },
    h(
      'div',
      { class: 'trade' },
      picture?.(),
      h('div', { class: 'trade-text' }, h('p', {}, detail), h('dl', {}, money(delta < 0 ? 'Giá' : 'Nhận được', Math.abs(delta), true), money('Đang có', have), money(delta < 0 ? 'Còn lại' : 'Sẽ có', have + delta))),
    ),
    h(
      'div',
      { class: 'panel-choices' },
      h('button', { type: 'button', 'data-focus': true, click: onBack }, 'Thôi'),
      h('button', { type: 'button', class: 'primary', disabled: !view.can(command).ok, click: onYes }, verb),
    ),
  );
  el.dataset.step = 'trade';
  return el;
}
