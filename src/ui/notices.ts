import { fishPicture } from '../art/index.ts';
import { BUILD } from './build.ts';
import { h, num, xu } from './dom.ts';
import { icon } from './icons.ts';

export interface CatchProps {
  speciesId: string;
  name: string;
  tier: 'Rác' | 'Thường' | 'Khá' | 'Hiếm' | 'VIP';
  weight: number;
  price: number;
}

/** Kết quả lượt câu, hiện cạnh nhân vật, không che cảnh. */
export const catchNotice = (c: CatchProps) =>
  h(
    'div',
    { class: 'catch', role: 'status', 'data-tier': c.tier },
    fishPicture(c.speciesId, 112),
    h('div', {}, h('b', { class: 'catch-name' }, c.name), h('span', {}, `Hạng ${c.tier}, ${num(c.weight)} kg`), h('span', { class: 'catch-price' }, icon('coin'), `Bán được ${xu(c.price)}`)),
  );

/** Dải báo ở đầu cảnh, còn nguyên tới khi việc được báo không còn đúng. */
export function createBanner() {
  const lines = new Map<string, HTMLElement>();
  const el = h('div', { class: 'banner', role: 'status' });
  return {
    el,
    set(id: string, text: string | null) {
      if (text === null) {
        lines.get(id)?.remove();
        lines.delete(id);
      } else if (!lines.has(id)) {
        const line = h('p', {}, text);
        lines.set(id, line);
        el.append(line);
      }
    },
  };
}

/** Thông báo ngắn ở góc phải, tự biến mất. Hẹp vừa đủ để không che bảng đang mở. */
const TOAST_MS = 6000;
export function createToasts() {
  const el = h('div', { class: 'toasts', role: 'status' });
  return {
    el,
    add(title: string, ...lines: string[]): void {
      const toast = h('div', { class: 'toast' }, h('b', {}, title), ...lines.map((line) => h('span', {}, line)));
      el.append(toast);
      setTimeout(() => toast.remove(), TOAST_MS);
    },
  };
}

/** Lỗi bất ngờ: ván dừng hẳn, tải lại thì chơi tiếp từ bản lưu gần nhất. */
export const crashNotice = (onReload: () => void): HTMLElement =>
  h(
    'section',
    { class: 'panel alert', role: 'alertdialog', 'aria-label': 'Game gặp lỗi' },
    h('header', { class: 'panel-title' }, h('h2', {}, 'Game gặp lỗi')),
    h('div', { class: 'alert-body' }, h('p', {}, 'Tải lại để chơi tiếp từ lần lưu gần nhất.'), h('p', {}, `Nếu báo lỗi cho người làm game, chụp cả màn này nhé. Bản ${BUILD}`), h('button', { type: 'button', class: 'primary', 'data-focus': true, click: onReload }, 'Tải lại')),
  );

/** Tab khác đã mở game (FR21): tab này không ghi được nữa. */
export const otherTabNotice = (onTake: () => void): HTMLElement =>
  h(
    'section',
    { class: 'panel alert', role: 'alertdialog', 'aria-label': 'Game đang mở ở tab khác' },
    h('header', { class: 'panel-title' }, h('h2', {}, 'Game đang mở ở tab khác')),
    h('div', { class: 'alert-body' }, h('p', {}, 'Tiến độ đã lưu và bạn chơi tiếp được ở tab kia.'), h('button', { type: 'button', class: 'primary', 'data-focus': true, click: onTake }, 'Chơi ở tab này')),
  );

/** Bản lưu không đọc được (AC-FR20.1). */
export function corruptNotice(backedUp: boolean, onNew: () => void): HTMLElement {
  const kept = backedUp ? 'Game đã giữ một bản sao của dữ liệu cũ trong trình duyệt này.' : 'Trình duyệt hết chỗ nên game không giữ được bản sao của dữ liệu cũ.';
  return h(
    'section',
    { class: 'panel alert', role: 'alertdialog', 'aria-label': 'Dữ liệu lưu bị hỏng' },
    h('header', { class: 'panel-title' }, h('h2', {}, 'Dữ liệu lưu bị hỏng')),
    h('div', { class: 'alert-body' }, h('p', {}, 'Game không đọc được tiến độ đã lưu. ', kept), h('button', { type: 'button', class: 'primary', 'data-focus': true, click: onNew }, 'Chơi mới')),
  );
}
