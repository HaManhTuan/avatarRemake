import type { Allowed, Outcome } from '../types.ts';
import type { Save } from '../save.ts';
import type { Activity, State } from './activity.ts';

/** Bán cá cho Thương Lái theo giá đã chốt lúc câu được (FR16). */
export function market(state: State): Activity {
  /** Bảng chỉ mở khi đã đi tới nơi, nên đang mở nghĩa là đang đứng ở đó. */
  const inMarket = (check: (save: Save) => Allowed): Allowed => {
    if (!state.save || state.panel !== 'fish_shop') return { ok: false, reason: 'not_here' };
    return state.save.basket.length ? check(state.save) : { ok: false, reason: 'basket_empty' };
  };
  function sell(from: number, count: number): Outcome {
    const save = state.save!;
    const delta = save.basket.splice(from, count).reduce((sum, fish) => sum + fish.value, 0);
    save.currency.xu += delta;
    return { events: [{ type: 'xuChanged', delta }], persist: true };
  }
  return {
    rules: {
      sellFish: {
        can: ({ index }) => inMarket((save) => (save.basket[index] ? { ok: true } : { ok: false, reason: 'no_such_item' })),
        run: ({ index }) => sell(index, 1),
      },
      sellAll: {
        can: () => inMarket(() => ({ ok: true })),
        run: () => sell(0, state.save!.basket.length),
      },
    },
  };
}
