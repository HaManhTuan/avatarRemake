import { h } from './dom.ts';
import { icon, type IconName } from './icons.ts';

export interface PanelProps {
  title: string;
  icon: IconName;
  tabs?: { label: string; active: boolean; onSelect: () => void }[];
  footer?: (Node | string)[];
  onClose: () => void;
}

/** Vỏ chung của mọi bảng: tiêu đề, các mục, nội dung cuộn được, dòng chân. */
export function panel(p: PanelProps, ...body: Node[]): HTMLElement {
  return h(
    'section',
    { class: 'panel', role: 'dialog', 'aria-label': p.title },
    h('header', { class: 'panel-title' }, icon(p.icon), h('h2', {}, p.title), h('button', { type: 'button', class: 'panel-close', click: p.onClose }, 'Đóng')),
    p.tabs &&
      h('div', { class: 'tabs', role: 'tablist' }, ...p.tabs.map((t) => h('button', { type: 'button', role: 'tab', class: 'tab', 'aria-selected': String(t.active), click: t.onSelect }, t.label))),
    h('div', { class: 'panel-body' }, ...body),
    p.footer && h('footer', { class: 'panel-foot' }, ...p.footer),
  );
}

export interface RowProps {
  icon: IconName;
  name: string;
  detail: string;
  /** Dòng đang chọn, tô vàng như danh sách trong game Java. */
  current?: string;
  action?: { label: string; onClick: () => void; blocked?: string };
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
        r.action &&
          h(
            'div',
            { class: 'row-action' },
            h('button', { type: 'button', class: 'primary', disabled: !!r.action.blocked, click: r.action.onClick }, r.action.label),
            r.action.blocked && h('small', {}, r.action.blocked),
          ),
      ),
    ),
  );
