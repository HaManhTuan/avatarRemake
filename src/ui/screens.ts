import { SCENES } from '../core/data/scenes.ts';
import type { Command, GameView } from '../core/types.ts';
import { h } from './dom.ts';
import { panel } from './panel.ts';
import { leavePanel, routesPanel } from './routesPanel.ts';

/** Chọn màn hình cho bảng đang mở. Màn mới chỉ cần thêm ở đây. */
export function screenFor(view: GameView, send: (command: Command) => void): HTMLElement {
  if (view.openPanel === 'routes') return routesPanel(view, send);
  if (view.openPanel === 'leave') return leavePanel(send);
  // Nội dung cửa hàng và bảng nhiệm vụ có ở T10, T12, T13.
  const quests = view.openPanel === 'quests';
  const title = quests ? 'Nhiệm vụ' : (SCENES[view.scene].npcs.find((n) => n.id === view.openPanel)?.name ?? (view.openPanel === 'rod_shop' ? 'Tiệm Câu' : ''));
  const onClose = () => send({ type: 'closePanel' });
  return panel({ title, icon: quests ? 'quest' : 'hat', onClose }, h('p', { class: 'panel-note' }, 'Chưa mở cửa. Bạn quay lại sau nhé.'));
}
