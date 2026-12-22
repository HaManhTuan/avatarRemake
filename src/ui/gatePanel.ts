import { type LakeId, LAKES } from '../core/data/lakes.ts';
import type { Command, GameView } from '../core/types.ts';
import { h, xu } from './dom.ts';
import { list, panel } from './panel.ts';
import { blockedText } from './reason.ts';

/** Bảng phí ở cổng hồ (SCR4). */
export function gatePanel(view: GameView, send: (command: Command) => void): HTMLElement {
  const lakeId: LakeId = view.gate!;
  const lake = LAKES.find((l) => l.id === lakeId)!;
  const onClose = () => send({ type: 'closePanel' });
  const option = (pay: 'once' | 'forever', name: string, detail: string, price: number) => {
    const command = { type: 'enterLake', lakeId, pay } as const;
    return { icon: 'coin' as const, name, detail, action: { label: `Trả ${xu(price)}`, onClick: () => send(command), blocked: blockedText(view.can(command)) } };
  };
  const note = lakeId === 'lake_deep' && h('p', { class: 'panel-note' }, 'Cá ở đây khỏe hơn, nên dùng Cần trúc trở lên.');
  return panel(
    { title: `Cổng ${lake.name}`, icon: 'fish', onClose, footer: ['Bạn có ', h('b', {}, xu(view.hud!.xu)), h('button', { type: 'button', class: 'foot-action', click: onClose }, 'Thôi')] },
    ...(note ? [note] : []),
    list(option('once', 'Vào một lần', 'Lần sau qua cổng lại trả phí', lake.entryFee), option('forever', 'Mở mãi', 'Các lần sau vào không mất phí', lake.unlockPrice)),
  );
}
