import { itemPicture } from '../art/index.ts';
import { type Food, FOODS } from '../core/data/foods.ts';
import { BAG_MAX } from '../core/data/limits.ts';
import type { GameView } from '../core/types.ts';
import { h, xu } from './dom.ts';
import { list, panel } from './panel.ts';
import { type OnAsk, tradeButton } from './trade.ts';

export const foodEffect = (f: Food) => `Thể lực +${f.stamina}, độ no +${f.hunger}`;

/** Cô Hàng Rong (SCR7). */
export function foodShop({ view, onAsk, onClose }: { view: GameView; onAsk: OnAsk; onClose: () => void }): HTMLElement {
  const trade = tradeButton(view, onAsk);
  const buy = (f: Food, use: 'now' | 'bag', label: string) =>
    trade(label, {
      command: { type: 'buyFood', foodId: f.id, use },
      ask: `Mua ${f.name}?`,
      detail: use === 'now' ? `Dùng ngay. ${foodEffect(f)}` : 'Cất vào túi để dùng sau',
      picture: () => itemPicture(f.id, 96),
      delta: -f.price,
      verb: 'Mua',
    });
  return panel(
    { title: 'Cô Hàng Rong', icon: 'food', onClose, footer: ['Bạn có ', h('b', {}, xu(view.hud!.xu)), h('span', { class: 'foot-side' }, `Túi ${view.bag.length}/${BAG_MAX}`)] },
    list(
      ...FOODS.map((f) => ({
        id: f.id,
        icon: itemPicture(f.id),
        name: `${f.name}, ${xu(f.price)}`,
        detail: foodEffect(f),
        actions: [{ ...buy(f, 'now', 'Dùng ngay'), once: true }, buy(f, 'bag', 'Cất túi')],
      })),
    ),
  );
}
