import { itemPicture } from '../art/index.ts';
import { BAITS } from '../core/data/baits.ts';
import { FOODS } from '../core/data/foods.ts';
import { BAG_MAX, BASKET_MAX } from '../core/data/limits.ts';
import { RODS } from '../core/data/rods.ts';
import type { Command, GameView } from '../core/types.ts';
import { h, xu } from './dom.ts';
import { fishRow } from './fishRow.ts';
import { foodEffect } from './foodShop.ts';
import { baitDetail, commandButton } from './gearRows.ts';
import { list, panel, type RowProps } from './panel.ts';

export type BagTab = 'bait' | 'rods' | 'food' | 'fish';
/** Mồi đứng đầu vì hết mồi giữa buổi câu là lúc hay mở Hành trang nhất. */
const TABS: [BagTab, string][] = [['bait', 'Mồi câu'], ['rods', 'Cần câu'], ['food', 'Đồ ăn'], ['fish', 'Giỏ cá']];
const EMPTY: Record<BagTab, string> = {
  bait: '',
  rods: '',
  food: 'Chưa có món nào. Mua ở Cô Hàng Rong rồi chọn "Cất túi" để dành.',
  fish: 'Giỏ đang trống. Cá câu được sẽ nằm ở đây.',
};

export interface InventoryProps {
  view: GameView;
  tab: BagTab;
  send: (command: Command) => void;
  onTab: (tab: BagTab) => void;
  onClose: () => void;
}

/** Hành trang: đổi mồi, đổi cần, ăn món đã cất và xem giỏ cá ở bất cứ đâu (SCR9). */
export function inventory({ view, tab, send, onTab, onClose }: InventoryProps): HTMLElement {
  const gear = view.gear!;
  const action = commandButton(view, send);
  const rows: Record<BagTab, () => RowProps[]> = {
    // loại đã hết thì ẩn, trừ loại đang chọn: để thấy vì sao không quăng được
    bait: () =>
      BAITS.filter((b) => gear.baits[b.id] || gear.selectedBaitId === b.id).map((b) => ({
        id: b.id,
        icon: itemPicture(b.id),
        name: b.name,
        detail: baitDetail(b, gear.baits[b.id]),
        ...(gear.selectedBaitId === b.id ? { current: 'Đang dùng' } : { actions: [action({ type: 'selectBait', baitId: b.id }, 'Dùng')] }),
      })),
    rods: () =>
      RODS.filter((r) => gear.rods[r.id] !== undefined).map((r) => ({
        id: r.id,
        icon: itemPicture(r.id),
        name: r.name,
        detail: `Bền ${gear.rods[r.id]}/${r.maxDurability}`,
        ...(gear.equippedRodId === r.id ? { current: 'Đang dùng' } : { actions: [action({ type: 'equipRod', rodId: r.id }, 'Dùng')] }),
      })),
    food: () =>
      FOODS.filter((f) => view.bag.includes(f.id)).map((f) => ({
        id: f.id,
        icon: itemPicture(f.id),
        name: `${f.name} ×${view.bag.filter((id) => id === f.id).length}`,
        detail: foodEffect(f),
        actions: [{ ...action({ type: 'eatFromBag', index: view.bag.indexOf(f.id) }, 'Ăn'), once: true }],
      })),
    fish: () => view.basket.map((fish) => ({ ...fishRow(fish), note: xu(fish.value) })),
  };
  const shown = rows[tab]();
  const foot: Record<BagTab, string> = {
    bait: 'Hết mồi thì mua hoặc xin mồi cơm ở Lão Ngư.',
    rods: 'Mua và sửa cần ở Lão Ngư hoặc Tiệm Câu.',
    food: `Túi ${view.bag.length}/${BAG_MAX}`,
    fish: `Giỏ ${view.basket.length}/${BASKET_MAX}. Bán cho Thương Lái ở hồ.`,
  };
  return panel(
    { title: 'Hành trang', icon: 'bag', onClose, tabs: TABS.map(([id, label]) => ({ label, active: id === tab, onSelect: () => onTab(id) })), footer: [foot[tab]] },
    shown.length ? list(...shown) : h('p', { class: 'panel-note' }, EMPTY[tab]),
  );
}
