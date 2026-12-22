import { h, num, xu } from './dom.ts';
import { icon } from './icons.ts';

export interface CatchProps {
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
    icon('fish', 4),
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

/** Lỗi bất ngờ: ván dừng hẳn, tải lại thì chơi tiếp từ bản lưu gần nhất. */
export const crashNotice = (onReload: () => void): HTMLElement =>
  h(
    'section',
    { class: 'panel alert', role: 'alertdialog', 'aria-label': 'Game gặp lỗi' },
    h('header', { class: 'panel-title' }, h('h2', {}, 'Game gặp lỗi')),
    h('div', { class: 'alert-body' }, h('p', {}, 'Tải lại để chơi tiếp từ lần lưu gần nhất.'), h('button', { type: 'button', class: 'primary', 'data-focus': true, click: onReload }, 'Tải lại')),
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
