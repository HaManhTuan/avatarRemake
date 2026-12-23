import { CHARGE_SIZE, drawCharge, type Look } from '../art/index.ts';
import { type FoodId, FOODS } from '../core/data/foods.ts';
import { h } from './dom.ts';

const RUN_MS = 1500;
/** Giữ thêm một chút ở dáng cuối cho kịp đọc số. */
const HOLD_MS = 400;

export interface Meal {
  foodId: FoodId;
  /** Số thật được cộng, sau khi chặn ở 100. */
  stamina: number;
  hunger: number;
}

const gained = (name: string, n: number) => h('span', {}, n ? `${name} +${n}` : `${name} đã đầy`);

/** Thẻ nạp năng lượng khi ăn uống (SCR18), nằm bên trái bảng đang mở. Không nhận chuột, không lấy focus, tự hết. */
export function createChargeCard() {
  const el = h('div', { class: 'charge-slot', role: 'status' });
  let playing: { card: HTMLElement; since: number; draw: (t: number) => void } | null = null;
  return {
    el,
    /** Ăn món mới thì thay món đang chạy. */
    play({ foodId, stamina, hunger }: Meal, look: Look, now: number): void {
      const canvas = h('canvas', { width: CHARGE_SIZE * 3, height: CHARGE_SIZE * 3, 'aria-hidden': 'true' });
      const g = canvas.getContext('2d')!;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const card = h('div', { class: 'charge', 'data-food': foodId }, canvas, h('b', {}, FOODS.find((f) => f.id === foodId)!.name), gained('Thể lực', stamina), gained('Độ no', hunger));
      const draw = (t: number) => {
        g.setTransform(3, 0, 0, 3, 0, 0);
        g.clearRect(0, 0, CHARGE_SIZE, CHARGE_SIZE);
        drawCharge(g, look, foodId, t, still);
      };
      if (still) draw(1);
      playing = { card, since: now, draw: still ? () => {} : draw };
      el.replaceChildren(card);
    },
    render(now: number): void {
      if (!playing) return;
      const ms = now - playing.since;
      if (ms > RUN_MS + HOLD_MS) {
        playing.card.remove();
        playing = null;
      } else playing.draw(Math.min(1, Math.max(0, ms / RUN_MS)));
    },
  };
}
