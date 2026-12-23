import { h } from './dom.ts';
import { icon, type IconName } from './icons.ts';

export interface PanelProps {
  title: string;
  icon: IconName;
  tabs?: { label: string; active: boolean; onSelect: () => void }[];
  footer?: (Node | string)[];
  /** Chữ trên nút đóng, mặc định là "Đóng". */
  closeLabel?: string;
  onClose: () => void;
}

/** Tab và Shift+Tab chỉ quay vòng trong bảng (NFR7). Esc do `panelHost` lo. */
function trapTab(e: Event): void {
  const { key, shiftKey } = e as KeyboardEvent;
  if (key !== 'Tab') return;
  e.preventDefault();
  const section = e.currentTarget as HTMLElement;
  const buttons = [...section.querySelectorAll<HTMLElement>('button:not([disabled]), textarea')];
  const at = buttons.indexOf(section.ownerDocument.activeElement as HTMLElement);
  const next = at < 0 ? (shiftKey ? buttons.length - 1 : 0) : (at + (shiftKey ? -1 : 1) + buttons.length) % buttons.length;
  buttons[next]?.focus();
}

/** Vỏ chung của mọi bảng: tiêu đề, các mục, nội dung cuộn được, dòng chân. Bảng nào cũng dùng được bằng bàn phím. */
export function panel(p: PanelProps, ...body: (Node | false)[]): HTMLElement {
  const el = h(
    'section',
    { class: 'panel', role: 'dialog', 'aria-label': p.title, tabindex: -1, keydown: trapTab },
    h('header', { class: 'panel-title' }, icon(p.icon), h('h2', {}, p.title), h('button', { type: 'button', class: 'panel-close', click: p.onClose }, p.closeLabel ?? 'Đóng')),
    p.tabs &&
      h('div', { class: 'tabs', role: 'tablist' }, ...p.tabs.map((t) => h('button', { type: 'button', role: 'tab', class: 'tab', 'aria-selected': String(t.active), click: t.onSelect }, t.label))),
    h('div', { class: 'panel-body' }, ...body),
    p.footer && h('footer', { class: 'panel-foot' }, ...p.footer),
  );
  // Bảng tự khai nút chọn sẵn bằng `data-focus`; không khai thì là mục đang xem, rồi nút Đóng.
  // Nút chọn sẵn không bao giờ là nút mua, bán hay ăn: Space cũng là phím quăng câu nên rất dễ lỡ bấm.
  if (!el.querySelector('[data-focus]')) (el.querySelector('.tab[aria-selected="true"]') ?? el.querySelector('.panel-close'))!.setAttribute('data-focus', '');
  return el;
}

export interface RowAction {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  /** Lý do nút mờ, ghi dưới nút. */
  blocked?: string;
  /** Nút được chọn sẵn khi mở bảng. */
  focus?: boolean;
  /** Bấm xong thì focus về bảng, để bấm thêm lần nữa không làm lại việc đó (ăn). */
  once?: boolean;
}

export interface RowProps {
  /** Mã của món, để nút trong dòng giữ được focus khi danh sách co lại. Bỏ trống thì giữ theo thứ tự nút (bán cá: sang con kế tiếp). */
  id?: string;
  /** Tên biểu tượng, hoặc hình đã vẽ sẵn (con cá). */
  icon: IconName | HTMLCanvasElement;
  name: string;
  detail: string;
  /** Dòng đang chọn, tô vàng như danh sách trong game Java. */
  current?: string;
  /** Chữ ở cuối dòng, ví dụ giá con cá. */
  note?: string;
  actions?: RowAction[];
}

export const list = (...rows: RowProps[]) =>
  h(
    'ul',
    { class: 'list' },
    ...rows.map((r) => {
      const key = (at: number) => r.id !== undefined && { 'data-key': `${r.id} ${at}` };
      return h(
        'li',
        { class: 'row', 'data-current': String(!!r.current) },
        typeof r.icon === 'string' ? icon(r.icon) : r.icon,
        h('div', { class: 'row-text' }, h('b', {}, r.name), h('span', {}, r.detail)),
        // vẫn là nút để giữ chỗ focus sau khi bấm "Dùng", nhưng bấm không có tác dụng
        r.current && h('button', { type: 'button', class: 'row-state', 'aria-disabled': 'true', ...key(0) }, r.current),
        r.note && h('b', { class: 'row-note' }, r.note),
        ...(r.actions ?? []).map((a, i) =>
          h(
            'div',
            { class: 'row-action' },
            h('button', { type: 'button', class: 'primary', disabled: !!a.disabled, 'data-focus': !!a.focus, 'data-once': !!a.once, ...key(i + (r.current ? 1 : 0)), click: a.onClick }, a.label),
            a.blocked && h('small', {}, a.blocked),
          ),
        ),
      );
    }),
  );
