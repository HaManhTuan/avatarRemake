import { BAITS } from '../core/data/baits.ts';
import { BASKET_MAX, isHungry, isTired } from '../core/data/limits.ts';
import type { GameView } from '../core/types.ts';
import { h, num, setAttr, setText } from './dom.ts';
import type { DrawLook, LookChoice } from './outfitPanel.ts';
import { icon, type IconName } from './icons.ts';

export type HudData = NonNullable<GameView['hud']>;

const clamp = (n: number, max: number) => Math.max(0, Math.min(max, Math.round(n)));

function meter(name: string, iconName: IconName) {
  const fill = h('i', { class: 'meter-fill' });
  const value = h('b', { class: 'meter-value' });
  const el = h('div', { class: 'meter', role: 'meter', 'aria-label': name, 'aria-valuemin': 0, title: name }, icon(iconName), h('span', { class: 'meter-track' }, fill), value);
  return {
    el,
    render(raw: number, max: number, low: boolean) {
      const n = clamp(raw, max);
      setAttr(el, 'aria-valuenow', n);
      setAttr(el, 'aria-valuemax', max);
      setAttr(el, 'data-low', String(low));
      fill.style.width = `${(n / max) * 100}%`; // không dùng setAttribute('style'): CSP chặn
      setText(value, `${num(n)}${max === 100 ? '' : `/${max}`}${low ? ' !' : ''}`);
    },
  };
}

function counter(name: string, iconName: IconName) {
  const value = h('b');
  return { el: h('div', { class: 'counter', title: name }, icon(iconName), h('span', { class: 'sr-only' }, name), value), value };
}

/** Nút trên HUD: bấm chuột xong thì nhả focus, để Space sau đó vẫn là phím quăng câu. */
const hudButton = (name: string, className: string, onClick: () => void, face: Node) =>
  h('button', { type: 'button', class: className, 'aria-label': name, title: name, click: (e) => ((e as MouseEvent).detail && (e.currentTarget as HTMLElement).blur(), onClick()) }, face);

export interface HudProps {
  /** Vẽ khuôn mặt nhân vật vào nút góc trái. */
  drawFace: DrawLook;
  onOpen: (panel: 'outfit' | 'guide') => void;
}

export function createHud({ drawFace, onOpen }: HudProps) {
  const face = h('canvas', { width: 34, height: 34 });
  const outfit = hudButton('Đổi bộ đồ', 'hud-face', () => onOpen('outfit'), face);
  const help = hudButton('Hướng dẫn', 'soft square hud-help', () => onOpen('guide'), document.createTextNode('?'));
  let drawn = '';
  const scene = h('strong', { class: 'hud-scene' });
  const coins = counter('Xu', 'coin');
  const stamina = meter('Thể lực', 'stamina');
  const satiety = meter('Độ no', 'hunger');
  const rod = meter('Độ bền cần', 'rod');
  const bait = counter('Mồi', 'bait');
  const basket = counter('Giỏ cá', 'basket');
  const el = h('header', { class: 'hud' }, outfit, scene, coins.el, stamina.el, satiety.el, rod.el, bait.el, basket.el, help);
  return {
    el,
    render(p: HudData, look: LookChoice, locked: boolean) {
      const { gender, outfitId } = look;
      if (drawn !== outfitId) drawFace(face, { gender, outfitId });
      drawn = outfitId;
      outfit.disabled = help.disabled = locked;
      setText(scene, p.sceneName);
      setText(coins.value, num(p.xu));
      stamina.render(p.stamina, 100, isTired(p));
      satiety.render(p.hunger, 100, isHungry(p));
      rod.render(p.durability, p.maxDurability, p.durability <= p.maxDurability * 0.2);
      setText(bait.value, `${BAITS.find((b) => b.id === p.baitId)!.name} ×${p.baitCount}`);
      setAttr(bait.el, 'data-low', String(p.baitCount === 0));
      setText(basket.value, `${p.basketCount}/${BASKET_MAX}`);
      setAttr(basket.el, 'data-low', String(p.basketCount >= BASKET_MAX));
    },
  };
}
