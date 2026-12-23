import type { Command, GameView, PanelId } from '../core/types.ts';
import { h } from './dom.ts';
import { list, panel } from './panel.ts';

export interface MenuProps {
  view: Pick<GameView, 'settings'>;
  goTo: (panel: PanelId) => void;
  onMute: (muted: boolean) => void;
  onClose: () => void;
}

/** Menu (SCR16): mỗi dòng mở một bảng khác, riêng âm thanh bật tắt ngay tại chỗ. */
export function menu({ view, goTo, onMute, onClose }: MenuProps): HTMLElement {
  const { muted } = view.settings;
  return panel(
    { title: 'Menu', icon: 'more', onClose },
    list(
      { id: 'outfit', icon: 'shirt', name: 'Đổi bộ đồ', detail: 'Chọn Nam hay Nữ và một trong 3 bộ', actions: [{ label: 'Đổi đồ', onClick: () => goTo('outfit') }] },
      { id: 'sound', icon: muted ? 'mute' : 'sound', name: 'Âm thanh', detail: muted ? 'Đang tắt' : 'Đang bật', actions: [{ label: muted ? 'Bật tiếng' : 'Tắt tiếng', onClick: () => onMute(!muted) }] },
      { id: 'guide', icon: 'help', name: 'Hướng dẫn', detail: 'Xem lại cách chơi', actions: [{ label: 'Xem', onClick: () => goTo('guide') }] },
      { id: 'stats', icon: 'chart', name: 'Thống kê', detail: 'Giờ chơi, số ngày chơi và kỷ lục', actions: [{ label: 'Mở', onClick: () => goTo('stats') }] },
      { id: 'reset', icon: 'reset', name: 'Chơi lại từ đầu', detail: 'Bỏ nhân vật này và tạo nhân vật mới', actions: [{ label: 'Chơi lại từ đầu', onClick: () => goTo('reset') }] },
    ),
  );
}

/** Hỏi lại trước khi xóa tiến độ (SCR14). "Thôi" được chọn sẵn: lỡ bấm Space hay Enter không mất gì. */
export function confirmReset(send: (command: Command) => void, onReset: () => void): HTMLElement {
  const stay = () => send({ type: 'closePanel' });
  return panel(
    { title: 'Chơi lại từ đầu?', icon: 'more', onClose: stay },
    h('p', { class: 'panel-note' }, 'Bạn sẽ mất nhân vật, Xu, cần, mồi, cá, hồ đã mở và kỷ lục. Không lấy lại được.'),
    h('p', { class: 'panel-note' }, 'Nhiệm vụ hôm nay, thống kê giờ chơi và cài đặt âm thanh vẫn giữ.'),
    h(
      'div',
      { class: 'panel-choices' },
      h('button', { type: 'button', class: 'primary', 'data-focus': true, click: stay }, 'Thôi'),
      h('button', { type: 'button', class: 'danger', click: onReset }, 'Chơi lại từ đầu'),
    ),
  );
}
