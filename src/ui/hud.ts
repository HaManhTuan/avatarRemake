import { h, num, setAttr, setText } from './dom.ts';
import { icon, type IconName } from './icons.ts';

export interface HudProps {
  sceneName: string;
  xu: number;
  stamina: number;
  satiety: number;
  durability: number;
  durabilityMax: number;
  baitName: string;
  baitCount: number;
  basketCount: number;
}
export const LOW = 25;
export const BASKET_MAX = 20;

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

export function createHud() {
  const scene = h('strong', { class: 'hud-scene' });
  const coins = counter('Xu', 'coin');
  const stamina = meter('Thể lực', 'stamina');
  const satiety = meter('Độ no', 'hunger');
  const rod = meter('Độ bền cần', 'rod');
  const bait = counter('Mồi', 'bait');
  const basket = counter('Giỏ cá', 'basket');
  const el = h('header', { class: 'hud' }, scene, coins.el, stamina.el, satiety.el, rod.el, bait.el, basket.el);
  return {
    el,
    render(p: HudProps) {
      setText(scene, p.sceneName);
      setText(coins.value, num(p.xu));
      stamina.render(p.stamina, 100, p.stamina < LOW);
      satiety.render(p.satiety, 100, p.satiety < LOW);
      rod.render(p.durability, p.durabilityMax, p.durability <= p.durabilityMax * 0.2);
      setText(bait.value, `${p.baitName} ×${p.baitCount}`);
      setAttr(bait.el, 'data-low', String(p.baitCount === 0));
      setText(basket.value, `${p.basketCount}/${BASKET_MAX}`);
      setAttr(basket.el, 'data-low', String(p.basketCount >= BASKET_MAX));
    },
  };
}
