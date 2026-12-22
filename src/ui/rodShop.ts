import { RODS, type Rod, type RodId } from '../core/data/rods.ts';
import type { Command, GameView } from '../core/types.ts';
import { h, num, xu } from './dom.ts';
import { list, panel } from './panel.ts';
import { blockedText } from './reason.ts';

export type RodTab = 'rods' | 'repair' | 'bait';

const detail = (r: Rod) =>
  [`Bền ${r.maxDurability}`, r.extraMs && `thêm ${num(r.extraMs / 1000)} giây`, r.rareBonusPct && `cá hiếm +${r.rareBonusPct}%`].filter(Boolean).join(', ');

/** Cửa hàng của Lão Ngư, tab cần câu. */
export function rodShop(view: GameView, send: (command: Command) => void, onTab: (tab: RodTab) => void): HTMLElement {
  const gear = view.gear!;
  const action = (type: 'buyRod' | 'equipRod', rodId: RodId, label: string) => {
    const command = { type, rodId };
    return { label, onClick: () => send(command), blocked: blockedText(view.can(command)) };
  };
  return panel(
    {
      title: 'Lão Ngư',
      icon: 'hat',
      onClose: () => send({ type: 'closePanel' }),
      tabs: [
        { label: 'Cần câu', active: true, onSelect: () => onTab('rods') },
        { label: 'Sửa cần', active: false, onSelect: () => onTab('repair') },
        { label: 'Mồi câu', active: false, onSelect: () => onTab('bait') },
      ],
      footer: ['Bạn có ', h('b', {}, xu(view.hud!.xu))],
    },
    list(
      ...RODS.map((r) => ({
        icon: 'rod' as const,
        name: r.name,
        detail: detail(r),
        ...(gear.equippedRodId === r.id
          ? { current: 'Đang dùng' }
          : { actions: [gear.rods[r.id] !== undefined ? action('equipRod', r.id, 'Dùng') : action('buyRod', r.id, `Mua ${xu(r.price)}`)] }),
      })),
    ),
  );
}
