import type { GameView } from '../core/types.ts';
import { h, setAttr, setText } from './dom.ts';
import { type Dir, icon, type IconName } from './icons.ts';
import { blockedText } from './reason.ts';

export type BarAction = 'primary' | 'rodShop' | 'foodShop' | 'fishShop' | 'inventory' | 'quests' | 'mute' | 'menu' | Dir;
export type Loading = 'walk' | 'wait';
/** Chữ cho trình đọc màn hình khi nút chỉ còn hiệu ứng. */
const LOADING: Record<Loading, string> = { walk: 'Đang đi', wait: 'Đang chờ cá' };

export interface ActionBarProps {
  /** Đang QTE thì nút chính nhường chỗ cho 4 mũi tên. */
  mode: 'action' | 'qte';
  label: string;
  /** Có lý do thì nút chính mờ và lý do hiện ngay trên nút. */
  blocked?: string;
  /** Đang chờ một việc tự xong: khung nút ẩn đi, chỉ còn một hiệu ứng nhẹ. */
  loading?: Loading;
  shopsEnabled: boolean;
  muted: boolean;
  /** Chỉ có nút chính: các nút còn lại chưa nối vào game (T12, T13, T18). */
  primaryOnly?: boolean;
}

/** Chữ trên nút chính theo lượt câu. */
export function castButton(view: GameView): { label: string; blocked?: string; loading?: Loading } {
  if (view.phase === 'bite') return { label: 'Giật!' };
  if (view.phase === 'waiting') return { label: 'Quăng câu', loading: 'wait' };
  if (view.phase === 'result') return { label: 'Quăng câu', blocked: { won: 'Được cá rồi!', lost: 'Cá tuột mất!', missed: 'Cá chạy mất rồi!' }[view.result!.outcome] };
  const allowed = view.can({ type: 'cast' });
  if (allowed.ok) return { label: 'Quăng câu' };
  if (allowed.reason === 'moving') return { label: 'Quăng câu', loading: 'walk' };
  return { label: 'Quăng câu', blocked: blockedText(allowed) };
}

export const DIRS: [Dir, string][] = [['left', 'Trái'], ['up', 'Lên'], ['down', 'Xuống'], ['right', 'Phải']];

export function createActionBar(onAction: (a: BarAction) => void) {
  const soft = (a: BarAction, name: string, i: IconName) =>
    h('button', { type: 'button', class: 'soft', click: () => onAction(a) }, icon(i), name);

  const shops = [soft('rodShop', 'Lão Ngư', 'hat'), soft('foodShop', 'Hàng Rong', 'food'), soft('fishShop', 'Thương Lái', 'sell')];
  const label = h('span');
  const hint = h('kbd');
  const status = h('span', { class: 'sr-only' });
  // phần hình do CSS vẽ: gợn sóng và phao khi chờ, vệt sáng khi đi
  const art = () => h('i', { 'aria-hidden': 'true' });
  const loader = h('span', { class: 'loader' }, art(), art(), art(), status);
  const primary = h('button', { type: 'button', class: 'primary cast', click: () => onAction('primary') }, label, hint, loader);
  const arrows = h(
    'div',
    { class: 'arrows', role: 'group', 'aria-label': 'Phím mũi tên' },
    ...DIRS.map(([d, name]) =>
      h(
        'button',
        {
          type: 'button',
          class: 'primary arrow',
          'aria-label': name,
          click: (e) => {
            // bấm chuột xong thì nhả focus, để Space sau đó không bấm lại mũi tên này
            if ((e as MouseEvent).detail) (e.currentTarget as HTMLElement).blur();
            onAction(d);
          },
        },
        icon(d),
      ),
    ),
  );
  const mute = h('button', { type: 'button', class: 'soft square', click: () => onAction('mute') });
  const el = h(
    'footer',
    { class: 'action-bar' },
    h('nav', { class: 'soft-group', 'aria-label': 'Đi tới cửa hàng' }, ...shops),
    h('div', { class: 'bar-center' }, primary, arrows),
    h(
      'nav',
      { class: 'soft-group end', 'aria-label': 'Bảng của bạn' },
      soft('inventory', 'Hành trang', 'bag'),
      soft('quests', 'Nhiệm vụ', 'quest'),
      mute,
      h('button', { type: 'button', class: 'soft square', 'aria-label': 'Menu', title: 'Menu', click: () => onAction('menu') }, icon('more')),
    ),
  );
  let muted: boolean | null = null;
  const sides = [...el.querySelectorAll('nav')];
  return {
    el,
    render(p: ActionBarProps) {
      primary.hidden = p.mode === 'qte';
      arrows.hidden = p.mode !== 'qte';
      setText(label, p.blocked ?? p.label);
      setText(hint, 'Space');
      setText(status, p.loading ? LOADING[p.loading] : '');
      loader.hidden = !p.loading;
      if (p.loading) setAttr(primary, 'data-loading', p.loading);
      else primary.removeAttribute('data-loading');
      label.hidden = !!p.loading;
      hint.hidden = !!(p.blocked || p.loading);
      primary.disabled = !!(p.blocked || p.loading);
      for (const b of shops) b.disabled = !p.shopsEnabled;
      // ẩn mà vẫn giữ chỗ, để nút chính ở giữa
      for (const nav of sides) nav.style.visibility = p.primaryOnly ? 'hidden' : '';
      if (muted === p.muted) return;
      muted = p.muted;
      const name = muted ? 'Bật tiếng' : 'Tắt tiếng';
      mute.replaceChildren(icon(muted ? 'mute' : 'sound'));
      mute.setAttribute('aria-label', name);
      mute.title = name;
    },
  };
}
