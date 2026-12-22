import { h } from './dom.ts';
import { icon, type IconName } from './icons.ts';

export interface PanelProps {
  title: string;
  icon: IconName;
  tabs?: { label: string; active: boolean; onSelect: () => void }[];
  footer?: (Node | string)[];
  onClose: () => void;
}

/** Esc đóng bảng; Tab và Shift+Tab chỉ quay vòng trong bảng (NFR7). */
function keys(onClose: () => void) {
  return (e: Event): void => {
    const { key, shiftKey } = e as KeyboardEvent;
    if (key !== 'Escape' && key !== 'Tab') return;
    e.preventDefault();
    if (key === 'Escape') return onClose();
    const section = e.currentTarget as HTMLElement;
    const buttons = [...section.querySelectorAll<HTMLButtonElement>('button:not([disabled])')];
    const at = buttons.indexOf(section.ownerDocument.activeElement as HTMLButtonElement);
    const next = at < 0 ? (shiftKey ? buttons.length - 1 : 0) : (at + (shiftKey ? -1 : 1) + buttons.length) % buttons.length;
    buttons[next]?.focus();
  };
}

/** Vỏ chung của mọi bảng: tiêu đề, các mục, nội dung cuộn được, dòng chân. Bảng nào cũng dùng được bằng bàn phím. */
export function panel(p: PanelProps, ...body: Node[]): HTMLElement {
  const el = h(
    'section',
    { class: 'panel', role: 'dialog', 'aria-label': p.title, tabindex: -1, keydown: keys(p.onClose) },
    h('header', { class: 'panel-title' }, icon(p.icon), h('h2', {}, p.title), h('button', { type: 'button', class: 'panel-close', click: p.onClose }, 'Đóng')),
    p.tabs &&
      h('div', { class: 'tabs', role: 'tablist' }, ...p.tabs.map((t) => h('button', { type: 'button', role: 'tab', class: 'tab', 'aria-selected': String(t.active), click: t.onSelect }, t.label))),
    h('div', { class: 'panel-body' }, ...body),
    p.footer && h('footer', { class: 'panel-foot' }, ...p.footer),
  );
  // mở bảng thì chọn sẵn nút chính đầu tiên bấm được, không có thì nút Đóng
  (el.querySelector('button.primary:not([disabled])') ?? el.querySelector('.panel-close'))!.setAttribute('data-focus', '');
  return el;
}

export interface RowProps {
  icon: IconName;
  name: string;
  detail: string;
  /** Dòng đang chọn, tô vàng như danh sách trong game Java. */
  current?: string;
  actions?: { label: string; onClick: () => void; blocked?: string }[];
}

export const list = (...rows: RowProps[]) =>
  h(
    'ul',
    { class: 'list' },
    ...rows.map((r) =>
      h(
        'li',
        { class: 'row', 'data-current': String(!!r.current) },
        icon(r.icon),
        h('div', { class: 'row-text' }, h('b', {}, r.name), h('span', {}, r.detail)),
        r.current && h('strong', { class: 'row-state' }, r.current),
        ...(r.actions ?? []).map((a) =>
          h(
            'div',
            { class: 'row-action' },
            h('button', { type: 'button', class: 'primary', disabled: !!a.blocked, click: a.onClick }, a.label),
            a.blocked && h('small', {}, a.blocked),
          ),
        ),
      ),
    ),
  );
