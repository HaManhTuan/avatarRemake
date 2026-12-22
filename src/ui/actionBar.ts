import { h, setText } from './dom.ts';
import { type Dir, icon, type IconName } from './icons.ts';

export type BarAction = 'primary' | 'rodShop' | 'foodShop' | 'fishShop' | 'inventory' | 'quests' | 'mute' | 'menu' | Dir;
export interface ActionBarProps {
  /** Đang QTE thì nút chính nhường chỗ cho 4 mũi tên. */
  mode: 'action' | 'qte';
  label: string;
  /** Có lý do thì nút chính mờ và lý do hiện ngay trên nút. */
  blocked?: string;
  shopsEnabled: boolean;
  muted: boolean;
}

export const DIRS: [Dir, string][] = [['left', 'Trái'], ['up', 'Lên'], ['down', 'Xuống'], ['right', 'Phải']];

export function createActionBar(onAction: (a: BarAction) => void) {
  const soft = (a: BarAction, name: string, i: IconName) =>
    h('button', { type: 'button', class: 'soft', click: () => onAction(a) }, icon(i), name);

  const shops = [soft('rodShop', 'Lão Ngư', 'hat'), soft('foodShop', 'Hàng Rong', 'food'), soft('fishShop', 'Thương Lái', 'sell')];
  const label = h('span');
  const hint = h('kbd');
  const primary = h('button', { type: 'button', class: 'primary cast', click: () => onAction('primary') }, label, hint);
  const arrows = h(
    'div',
    { class: 'arrows', role: 'group', 'aria-label': 'Phím mũi tên' },
    ...DIRS.map(([d, name]) => h('button', { type: 'button', class: 'primary arrow', 'aria-label': name, click: () => onAction(d) }, icon(d))),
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
  return {
    el,
    render(p: ActionBarProps) {
      primary.hidden = p.mode === 'qte';
      arrows.hidden = p.mode !== 'qte';
      setText(label, p.blocked ?? p.label);
      setText(hint, 'Space');
      hint.hidden = !!p.blocked;
      primary.disabled = !!p.blocked;
      for (const b of shops) b.disabled = !p.shopsEnabled;
      if (muted === p.muted) return;
      muted = p.muted;
      const name = muted ? 'Bật tiếng' : 'Tắt tiếng';
      mute.replaceChildren(icon(muted ? 'mute' : 'sound'));
      mute.setAttribute('aria-label', name);
      mute.title = name;
    },
  };
}
