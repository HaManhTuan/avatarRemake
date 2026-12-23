import { FOODS, type FoodId } from '../data/foods.ts';
import { BAG_MAX, STAT_MAX } from '../data/limits.ts';
import { afford } from '../economy.ts';
import type { Save } from '../save.ts';
import type { GameEvent } from '../types.ts';
import { type Activity, type State, whenIdle } from './activity.ts';

const foodOf = (id: FoodId) => FOODS.find((f) => f.id === id)!;

function eat({ stats }: Save, id: FoodId): GameEvent[] {
  const food = foodOf(id);
  const stamina = Math.min(food.stamina, STAT_MAX - stats.stamina);
  const hunger = Math.min(food.hunger, STAT_MAX - stats.hunger);
  stats.stamina += stamina;
  stats.hunger += hunger;
  return [{ type: 'statsChanged' }, { type: 'ate', foodId: id, stamina, hunger }];
}

/** Mua đồ ăn ở Cô Hàng Rong, và dùng món trong túi ở bất cứ đâu ngoài lượt câu (FR15). */
export function food(state: State): Activity {
  return {
    rules: {
      buyFood: {
        can({ foodId, use }) {
          const { save } = state;
          if (!save || state.panel !== 'food_shop') return { ok: false, reason: 'not_here' };
          if (use === 'bag' && save.foodBag.length >= BAG_MAX) return { ok: false, reason: 'bag_full' };
          return afford(save, foodOf(foodId).price);
        },
        run({ foodId, use }) {
          const save = state.save!;
          const { price } = foodOf(foodId);
          save.currency.xu -= price;
          const paid: GameEvent = { type: 'xuChanged', delta: -price };
          if (use === 'now') return { events: [paid, ...eat(save, foodId)], persist: true };
          save.foodBag.push(foodId);
          return { events: [paid, { type: 'bagChanged' }], persist: true };
        },
      },
      eatFromBag: {
        can: ({ index }) => whenIdle(state, (save) => (save.foodBag[index] ? { ok: true } : { ok: false, reason: 'no_such_item' })),
        run({ index }) {
          const save = state.save!;
          const [id] = save.foodBag.splice(index, 1);
          return { events: [{ type: 'bagChanged' }, ...eat(save, id!)], persist: true };
        },
      },
    },
  };
}
