import { itemPicture } from '../art/index.ts';
import { LAKES } from '../core/data/lakes.ts';
import { RODS } from '../core/data/rods.ts';
import type { Command, GameView, Route } from '../core/types.ts';
import { h, xu } from './dom.ts';
import { commandButton } from './gearRows.ts';
import { list, panel } from './panel.ts';
import { type OnAsk, tradeButton } from './trade.ts';

function detail(r: Route): string {
  if (!r.once) return 'Vé miễn phí';
  if (r.free) return 'Đã mở mãi';
  if (r.requiredRodId) return `Cần có ${RODS.find((rod) => rod.id === r.requiredRodId)!.name} trở lên`;
  return r.lakeId === 'lake_deep' ? 'Cá khỏe, nên dùng Cần trúc trở lên' : 'Trả theo lượt hoặc mở mãi';
}

/** Bảng tuyến xe ở bến (SCR4). */
export function routesPanel(view: GameView, send: (command: Command) => void, onAsk: OnAsk): HTMLElement {
  const trade = tradeButton(view, onAsk);
  const nameOf = (r: Route) => LAKES.find((l) => l.id === r.lakeId)!.name;
  const ticket = (r: Route, pay: 'once' | 'forever', label: string) =>
    trade(`${label} ${xu(r[pay])}`, {
      command: { type: 'enterLake', lakeId: r.lakeId, pay },
      ask: pay === 'once' ? `Đi ${nameOf(r)} một lượt?` : `Mở mãi ${nameOf(r)}?`,
      detail: pay === 'once' ? 'Về phố là hết vé, lần sau phải trả lại' : 'Đi ngay bây giờ, những lần sau không mất phí',
      picture: () => itemPicture(r.lakeId, 96),
      delta: -r[pay],
      verb: pay === 'once' ? 'Mua vé' : 'Mở mãi',
    });
  const onClose = () => send({ type: 'closePanel' });
  return panel(
    { title: 'Bến xe buýt', icon: 'bus', onClose, footer: ['Bạn có ', h('b', {}, xu(view.hud!.xu)), h('button', { type: 'button', class: 'foot-action', click: onClose }, 'Thôi')] },
    list(
      ...view.routes.map((r) => ({
        icon: itemPicture(r.lakeId),
        name: nameOf(r),
        detail: detail(r),
        actions: r.free ? [{ ...commandButton(view, send)({ type: 'enterLake', lakeId: r.lakeId, pay: 'once' }, 'Đi'), focus: true }] : [ticket(r, 'once', 'Đi một lượt'), ticket(r, 'forever', 'Mở mãi')],
      })),
    ),
  );
}

/** Hỏi lại trước khi về phố bằng xe khi đang dùng vé lượt (AC-FR4.8). "Ở lại" được chọn sẵn: bấm Enter vội không mất vé. */
export function leavePanel(send: (command: Command) => void): HTMLElement {
  const stay = () => send({ type: 'closePanel' });
  return panel(
    { title: 'Về phố?', icon: 'bus', onClose: stay },
    h('p', { class: 'panel-note' }, 'Về phố là hết vé lượt này. Lần sau vào hồ phải trả phí lại.'),
    h(
      'div',
      { class: 'panel-choices' },
      h('button', { type: 'button', class: 'primary', 'data-focus': true, click: stay }, 'Ở lại'),
      h('button', { type: 'button', class: 'primary', click: () => send({ type: 'leaveLake' }) }, 'Về phố'),
    ),
  );
}
