import { BAIT_PACK } from '../data/baits.ts';
import { checkBuyBait, checkBuyRod, checkOwned, checkRepair, packPriceOf, repairOf, rodOf } from '../economy.ts';
import type { Save } from '../save.ts';
import type { Allowed, Outcome } from '../types.ts';
import { type Activity, type State, whenIdle } from './activity.ts';

/** Lão Ngư ở hồ và Tiệm Câu ở phố: cùng hàng, cùng giá (FR31). Chọn cần và mồi thì ở đâu cũng được. */
export function shop(state: State): Activity {
  /** Bảng cửa hàng chỉ mở khi đã đi tới nơi, nên đang mở nghĩa là đang đứng ở đó. */
  const inShop = (check: (save: Save) => Allowed): Allowed => (state.save && state.panel === 'rod_shop' ? check(state.save) : { ok: false, reason: 'not_here' });

  /** Trả tiền xong thì đồ đổi; miễn phí thì không báo đổi Xu. */
  function gearChanged(price = 0): Outcome {
    state.save!.currency.xu -= price;
    return { events: [...(price ? [{ type: 'xuChanged', delta: -price } as const] : []), { type: 'gearChanged' }], persist: true };
  }

  return {
    rules: {
      buyRod: {
        can: ({ rodId }) => inShop((save) => checkBuyRod(save, rodId)),
        run({ rodId }) {
          const { price, maxDurability } = rodOf(rodId);
          state.save!.equipment.rods[rodId] = maxDurability;
          return gearChanged(price);
        },
      },
      equipRod: {
        can: ({ rodId }) => whenIdle(state, (save) => checkOwned(save, rodId)),
        run({ rodId }) {
          state.save!.equipment.equippedRodId = rodId;
          return gearChanged();
        },
      },
      repairRod: {
        can: ({ rodId }) => inShop((save) => checkRepair(save, rodId)),
        run({ rodId }) {
          const { points, price } = repairOf(state.save!, rodId);
          state.save!.equipment.rods[rodId]! += points;
          return gearChanged(price);
        },
      },
      buyBait: {
        can: ({ baitId }) => inShop((save) => checkBuyBait(save, baitId)),
        run({ baitId }) {
          state.save!.equipment.baits[baitId] += BAIT_PACK;
          return gearChanged(packPriceOf(baitId)!);
        },
      },
      claimRice: {
        can: () => inShop((save) => (save.equipment.baits.rice ? { ok: false, reason: 'rice_not_empty' } : { ok: true })),
        run() {
          state.save!.equipment.baits.rice += BAIT_PACK;
          return gearChanged();
        },
      },
      selectBait: {
        can: () => whenIdle(state, () => ({ ok: true })),
        run({ baitId }) {
          state.save!.equipment.selectedBaitId = baitId;
          return gearChanged();
        },
      },
    },
  };
}
