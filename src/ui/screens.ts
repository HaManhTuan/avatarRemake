import { SCENES } from '../core/data/scenes.ts';
import type { Command, GameView } from '../core/types.ts';
import { h } from './dom.ts';
import { gatePanel } from './gatePanel.ts';
import { panel } from './panel.ts';

/** Chọn màn hình cho bảng đang mở. Màn mới chỉ cần thêm ở đây. */
export function screenFor(view: GameView, send: (command: Command) => void): HTMLElement {
  if (view.gate) return gatePanel(view, send);
  // Nội dung cửa hàng và bảng nhiệm vụ có ở T10, T12, T13.
  const npc = SCENES[view.scene].npcs.find((n) => n.id === view.openPanel);
  const onClose = () => send({ type: 'closePanel' });
  return panel({ title: npc?.name ?? 'Nhiệm vụ', icon: npc ? 'hat' : 'quest', onClose }, h('p', { class: 'panel-note' }, 'Chưa mở cửa. Bạn quay lại sau nhé.'));
}
