import { h, num, xu } from './dom.ts';
import { list, panel } from './panel.ts';

export interface RodOffer {
  id: string;
  name: string;
  price: number;
  durability: number;
  extraTime: number;
  rareBonus: number;
  owned: boolean;
  equipped: boolean;
}
export interface RodShopProps {
  xu: number;
  rods: RodOffer[];
  onBuy: (id: string) => void;
  onEquip: (id: string) => void;
  onTab: (tab: 'rods' | 'repair' | 'bait') => void;
  onClose: () => void;
}

const detail = (r: RodOffer) =>
  [`Bền ${r.durability}`, r.extraTime && `thêm ${num(r.extraTime)} giây`, r.rareBonus && `cá hiếm +${r.rareBonus}%`].filter(Boolean).join(', ');

export const rodShop = (p: RodShopProps) =>
  panel(
    {
      title: 'Lão Ngư',
      icon: 'hat',
      onClose: p.onClose,
      tabs: [
        { label: 'Cần câu', active: true, onSelect: () => p.onTab('rods') },
        { label: 'Sửa cần', active: false, onSelect: () => p.onTab('repair') },
        { label: 'Mồi câu', active: false, onSelect: () => p.onTab('bait') },
      ],
      footer: ['Bạn có ', h('b', {}, xu(p.xu))],
    },
    list(
      ...p.rods.map((r) => {
        const missing = r.price - p.xu;
        const action = r.owned
          ? { label: 'Dùng', onClick: () => p.onEquip(r.id) }
          : { label: `Mua ${xu(r.price)}`, onClick: () => p.onBuy(r.id), blocked: missing > 0 ? `Thiếu ${xu(missing)}` : undefined };
        return { icon: 'rod' as const, name: r.name, detail: detail(r), ...(r.equipped ? { current: 'Đang dùng' } : { action }) };
      }),
    ),
  );
