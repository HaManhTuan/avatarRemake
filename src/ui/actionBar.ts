import type { Command, GameView, NpcId } from '../core/types.ts';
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
  /** Tên nút đi tới chỗ mua cần: Lão Ngư ở hồ, Tiệm Câu ở phố. */
  rodShopName: string;
  /** Các nút hai bên đang không bấm được. */
  disabled: readonly BarAction[];
  muted: boolean;
}

const SHOPS = [['rodShop', 'rod_shop'], ['foodShop', 'food_shop'], ['fishShop', 'fish_shop']] as const;
const PANELS = ['inventory', 'quests', 'menu'] as const;
/** Đích của nút nhanh tới người bán (FR29); nút khác thì `undefined`. */
export const shopOf = (a: BarAction): NpcId | undefined => SHOPS.find(([action]) => action === a)?.[1];

/** Nút nào đang mờ. Đang mở bảng thì cả thanh đã bị khóa, nên không làm mờ: nút mờ thì không nhận lại focus khi đóng bảng. */
export function disabledActions(view: GameView): BarAction[] {
  const off = (command: Command) => {
    const allowed = view.can(command);
    return !allowed.ok && allowed.reason !== 'panel_open';
  };
  return [...SHOPS.flatMap(([a, to]) => (off({ type: 'walkTo', to }) ? [a] : [])), ...(off({ type: 'openPanel', panel: 'inventory' }) ? PANELS : []), ...(off({ type: 'setMuted', muted: !view.settings.muted }) ? (['mute'] as const) : [])];
}

/** Chữ trên nút chính theo lượt câu. */
export function castButton(view: GameView): { label: string; blocked?: string; loading?: Loading } {
  if (view.phase === 'bite') return { label: 'Giật!' };
  if (view.phase === 'waiting') return { label: 'Quăng câu', loading: 'wait' };
  if (view.phase === 'result') return { label: 'Quăng câu', blocked: { won: 'Được cá rồi!', lost: 'Cá tuột mất!', missed: 'Cá chạy mất rồi!' }[view.result!.outcome] };
  const allowed = view.can({ type: 'cast' });
  if (allowed.ok) return { label: 'Quăng câu' };
  if (allowed.reason === 'moving') return { label: 'Quăng câu', loading: 'walk' };
  // hết cả mồi cơm thì chỉ luôn chỗ xin, vì đó là mồi miễn phí (EC11)
  if (allowed.reason === 'no_bait' && !view.gear!.baits.rice) return { label: 'Quăng câu', blocked: 'Hết mồi: xin mồi cơm ở Lão Ngư' };
  return { label: 'Quăng câu', blocked: blockedText(allowed) };
}

export const DIRS: [Dir, string][] = [['left', 'Trái'], ['up', 'Lên'], ['down', 'Xuống'], ['right', 'Phải']];

export function createActionBar(onAction: (a: BarAction) => void) {
  const buttons = new Map<BarAction, HTMLButtonElement>();
  /** Bấm chuột xong thì nhả focus, để Space sau đó thuộc về game chứ không bấm lại nút này. */
  function button(a: BarAction, attrs: Parameters<typeof h>[1], ...children: Node[]): HTMLButtonElement {
    const click = (e: Event) => {
      if ((e as MouseEvent).detail) (e.currentTarget as HTMLElement).blur();
      onAction(a);
    };
    const el = h('button', { type: 'button', ...attrs, click }, ...children);
    buttons.set(a, el);
    return el;
  }
  const soft = (a: BarAction, name: string, i: IconName) => button(a, { class: 'soft' }, icon(i), h('span', {}, name));

  const shops = [soft('rodShop', 'Lão Ngư', 'hat'), soft('foodShop', 'Hàng Rong', 'food'), soft('fishShop', 'Thương Lái', 'sell')];
  const label = h('span');
  const hint = h('kbd');
  const status = h('span', { class: 'sr-only' });
  // phần hình do CSS vẽ: gợn sóng và phao khi chờ, vệt sáng khi đi
  const art = () => h('i', { 'aria-hidden': 'true' });
  const loader = h('span', { class: 'loader' }, art(), art(), art(), status);
  const primary = button('primary', { class: 'primary cast' }, label, hint, loader);
  const arrows = h(
    'div',
    { class: 'arrows', role: 'group', 'aria-label': 'Phím mũi tên' },
    ...DIRS.map(([d, name]) =>
      button(d, { class: 'primary arrow', 'aria-label': name }, icon(d)),
    ),
  );
  const mute = button('mute', { class: 'soft square' });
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
      button('menu', { class: 'soft square', 'aria-label': 'Menu', title: 'Menu' }, icon('more')),
    ),
  );
  let muted: boolean | null = null;
  const rodShop = shops[0]!.querySelector('span')!;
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
      setText(rodShop, p.rodShopName);
      for (const [a, b] of buttons) {
        if (a === 'primary' || arrows.contains(b)) continue;
        b.disabled = p.disabled.includes(a);
      }
      if (muted === p.muted) return;
      muted = p.muted;
      const name = muted ? 'Bật tiếng' : 'Tắt tiếng';
      mute.replaceChildren(icon(muted ? 'mute' : 'sound'));
      mute.setAttribute('aria-label', name);
      mute.title = name;
    },
  };
}
