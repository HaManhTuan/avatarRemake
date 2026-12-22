import { type LakeId, LAKES } from '../core/data/lakes.ts';
import { RODS } from '../core/data/rods.ts';
import type { Allowed, Command } from '../core/types.ts';
import { h, xu } from './dom.ts';
import { list, panel } from './panel.ts';

export interface GatePanelProps {
  lakeId: LakeId;
  xu: number;
  can: (command: Command) => Allowed;
  onEnter: (command: Command) => void;
  onClose: () => void;
}

const blocked = (a: Allowed): string | undefined => {
  if (a.ok) return undefined;
  if (a.reason === 'need_rod') return `Phải có ${RODS.find((r) => r.id === a.rodId)!.name} trở lên`;
  return a.missing ? `Thiếu ${xu(a.missing)}` : undefined;
};

/** Bảng phí ở cổng hồ (SCR4). */
export function gatePanel(p: GatePanelProps): HTMLElement {
  const lake = LAKES.find((l) => l.id === p.lakeId)!;
  const option = (pay: 'once' | 'forever', name: string, detail: string, price: number) => {
    const command = { type: 'enterLake', lakeId: p.lakeId, pay } as const;
    return { icon: 'coin' as const, name, detail, action: { label: `Trả ${xu(price)}`, onClick: () => p.onEnter(command), blocked: blocked(p.can(command)) } };
  };
  const note = p.lakeId === 'lake_deep' && h('p', { class: 'panel-note' }, 'Cá ở đây khỏe hơn, nên dùng Cần trúc trở lên.');
  return panel(
    { title: `Cổng ${lake.name}`, icon: 'fish', onClose: p.onClose, footer: ['Bạn có ', h('b', {}, xu(p.xu)), h('button', { type: 'button', class: 'foot-action', click: p.onClose }, 'Thôi')] },
    ...(note ? [note] : []),
    list(option('once', 'Vào một lần', 'Lần sau qua cổng lại trả phí', lake.entryFee), option('forever', 'Mở mãi', 'Các lần sau vào không mất phí', lake.unlockPrice)),
  );
}
