import { fishPicture } from '../art/index.ts';
import { BASKET_MAX } from '../core/data/limits.ts';
import type { GameView } from '../core/types.ts';
import { h, xu } from './dom.ts';
import { fishRow } from './fishRow.ts';
import { list, panel } from './panel.ts';
import { type OnAsk, tradeButton } from './trade.ts';

/** Thương Lái (SCR8). "Bán tất cả" đứng trên danh sách, để bán lẻ từng con bằng Enter không trượt vào nó. */
export function fishShop({ view, onAsk, onClose }: { view: GameView; onAsk: OnAsk; onClose: () => void }): HTMLElement {
  const { basket } = view;
  const trade = tradeButton(view, onAsk);
  const total = basket.reduce((sum, fish) => sum + fish.value, 0);
  const all = trade('Bán tất cả', { command: { type: 'sellAll' }, ask: `Bán tất cả ${basket.length} con?`, detail: 'Bán hết cá đang có trong giỏ', delta: total, verb: 'Bán hết' });
  return panel(
    { title: 'Thương Lái', icon: 'sell', onClose, footer: ['Bạn có ', h('b', {}, xu(view.hud!.xu)), h('span', { class: 'foot-side' }, `Giỏ ${basket.length}/${BASKET_MAX}`)] },
    h(
      'div',
      { class: 'panel-top' },
      h('span', {}, basket.length ? `${basket.length} con, tất cả ${xu(total)}` : 'Giỏ chưa có cá'),
      h('button', { type: 'button', class: 'primary', disabled: !!all.disabled, 'data-key': 'all', click: all.onClick }, all.label),
    ),
    list(
      ...basket.map((fish, index) => {
        const row = fishRow(fish);
        return {
          ...row,
          actions: [trade(`Bán ${xu(fish.value)}`, { command: { type: 'sellFish', index }, ask: `Bán ${row.name}?`, detail: row.detail, picture: () => fishPicture(fish.speciesId, 132), delta: fish.value, verb: 'Bán' })],
        };
      }),
    ),
  );
}
