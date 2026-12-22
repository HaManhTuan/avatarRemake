import { LAKES } from '../core/data/lakes.ts';
import { RODS } from '../core/data/rods.ts';
import type { Command, GameView, Route } from '../core/types.ts';
import { h, xu } from './dom.ts';
import { list, panel } from './panel.ts';
import { blockedText } from './reason.ts';

function detail(r: Route): string {
  if (!r.once) return 'Vé miễn phí';
  if (r.free) return 'Đã mở mãi';
  if (r.requiredRodId) return `Cần có ${RODS.find((rod) => rod.id === r.requiredRodId)!.name} trở lên`;
  return r.lakeId === 'lake_deep' ? 'Cá khỏe, nên dùng Cần trúc trở lên' : 'Trả theo lượt hoặc mở mãi';
}

/** Bảng tuyến xe ở bến (SCR4). */
export function routesPanel(view: GameView, send: (command: Command) => void): HTMLElement {
  const go = (r: Route, pay: 'once' | 'forever', label: string) => {
    const command = { type: 'enterLake', lakeId: r.lakeId, pay } as const;
    return { label, onClick: () => send(command), blocked: blockedText(view.can(command)) };
  };
  const onClose = () => send({ type: 'closePanel' });
  return panel(
    { title: 'Bến xe buýt', icon: 'fish', onClose, footer: ['Bạn có ', h('b', {}, xu(view.hud!.xu)), h('button', { type: 'button', class: 'foot-action', click: onClose }, 'Thôi')] },
    list(
      ...view.routes.map((r) => ({
        icon: 'fish' as const,
        name: LAKES.find((l) => l.id === r.lakeId)!.name,
        detail: detail(r),
        actions: r.free ? [go(r, 'once', 'Đi')] : [go(r, 'once', `Đi một lượt ${xu(r.once)}`), go(r, 'forever', `Mở mãi ${xu(r.forever)}`)],
      })),
    ),
  );
}

/** Hỏi lại trước khi về phố bằng xe khi đang dùng vé lượt (AC-FR4.8). "Ở lại" đứng trước để được chọn sẵn: bấm Enter vội không mất vé. */
export function leavePanel(send: (command: Command) => void): HTMLElement {
  const stay = () => send({ type: 'closePanel' });
  return panel(
    { title: 'Về phố?', icon: 'coin', onClose: stay },
    h('p', { class: 'panel-note' }, 'Về phố là hết vé lượt này. Lần sau vào hồ phải trả phí lại.'),
    h(
      'div',
      { class: 'panel-choices' },
      h('button', { type: 'button', class: 'primary', click: stay }, 'Ở lại'),
      h('button', { type: 'button', class: 'primary', click: () => send({ type: 'leaveLake' }) }, 'Về phố'),
    ),
  );
}
