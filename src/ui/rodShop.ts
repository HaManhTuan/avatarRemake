import { itemPicture } from '../art/index.ts';
import { BAIT_PACK, BAITS } from '../core/data/baits.ts';
import { RODS } from '../core/data/rods.ts';
import type { Command, GameView, RepairOffer } from '../core/types.ts';
import { h, xu } from './dom.ts';
import { baitDetail, commandButton, rodDetail } from './gearRows.ts';
import { list, panel, type RowProps } from './panel.ts';
import { type OnAsk, tradeButton } from './trade.ts';

export type RodTab = 'rods' | 'repair' | 'bait';
const TABS: [RodTab, string][] = [['rods', 'Cần câu'], ['repair', 'Sửa cần'], ['bait', 'Mồi câu']];

function repairLabel({ points, price, free }: RepairOffer): string {
  if (free) return `Sửa miễn phí ${points} điểm`;
  return points ? `Sửa ${points} điểm ${xu(price)}` : 'Sửa';
}

export interface RodShopProps {
  view: GameView;
  /** Tên nơi bán: Lão Ngư ở hồ, Tiệm Câu ở phố. */
  title: string;
  tab: RodTab;
  send: (command: Command) => void;
  onAsk: OnAsk;
  onTab: (tab: RodTab) => void;
  onClose: () => void;
}

/** Cửa hàng cần và mồi (SCR6). */
export function rodShop({ view, title, tab, send, onAsk, onTab, onClose }: RodShopProps): HTMLElement {
  const gear = view.gear!;
  const action = commandButton(view, send);
  const trade = tradeButton(view, onAsk);

  const rows: Record<RodTab, () => RowProps[]> = {
    rods: () =>
      RODS.map((r) => ({
        id: r.id,
        icon: itemPicture(r.id),
        name: r.name,
        detail: rodDetail(r),
        ...(gear.equippedRodId === r.id
          ? { current: 'Đang dùng' }
          : { actions: [gear.rods[r.id] !== undefined ? action({ type: 'equipRod', rodId: r.id }, 'Dùng') : trade(`Mua ${xu(r.price)}`, { command: { type: 'buyRod', rodId: r.id }, ask: `Mua ${r.name}?`, detail: rodDetail(r), picture: () => itemPicture(r.id, 96), delta: -r.price, verb: 'Mua' })] }),
      })),
    repair: () =>
      view.repair.map((offer) => {
        const r = RODS.find((rod) => rod.id === offer.rodId)!;
        return {
          id: r.id,
          icon: itemPicture(r.id),
          name: r.name,
          detail: `Bền ${gear.rods[r.id]}/${r.maxDurability}, ${xu(r.repairPrice)} mỗi điểm`,
          actions: [
            offer.free
              ? action({ type: 'repairRod', rodId: r.id }, repairLabel(offer))
              : trade(repairLabel(offer), {
                  command: { type: 'repairRod', rodId: r.id },
                  ask: `Sửa ${r.name}?`,
                  detail: `Thêm ${offer.points} điểm, thành ${gear.rods[r.id]! + offer.points}/${r.maxDurability}`,
                  picture: () => itemPicture(r.id, 96),
                  delta: -offer.price,
                  verb: 'Sửa',
                }),
          ],
        };
      }),
    bait: () =>
      BAITS.map((b) => {
        const using = gear.selectedBaitId === b.id;
        const get = b.packPrice === null ? action({ type: 'claimRice' }, `Xin ${BAIT_PACK} mồi`) : trade(`Mua ${BAIT_PACK} mồi ${xu(b.packPrice)}`, {
                command: { type: 'buyBait', baitId: b.id },
                ask: `Mua ${b.name}?`,
                detail: `Gói ${BAIT_PACK} mồi, đang còn ${gear.baits[b.id]}`,
                picture: () => itemPicture(b.id, 96),
                delta: -b.packPrice,
                verb: 'Mua',
              });
        return {
          id: b.id,
          icon: itemPicture(b.id),
          name: b.name,
          detail: baitDetail(b, gear.baits[b.id]),
          ...(using && { current: 'Đang dùng' }),
          actions: [...(using ? [] : [action({ type: 'selectBait', baitId: b.id }, 'Dùng')]), get],
        };
      }),
  };

  return panel(
    {
      title,
      icon: view.scene === 'village' ? 'rod' : 'hat',
      onClose,
      tabs: TABS.map(([id, label]) => ({ label, active: id === tab, onSelect: () => onTab(id) })),
      footer: ['Bạn có ', h('b', {}, xu(view.hud!.xu))],
    },
    list(...rows[tab]()),
  );
}
