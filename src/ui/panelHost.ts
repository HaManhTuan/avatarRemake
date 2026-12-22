import type { GameView } from '../core/types.ts';

/** Đổi khi bảng đang mở hoặc dữ liệu nó có thể đang hiện đổi; `null` là không có bảng. */
const keyOf = (v: GameView) => v.openPanel && JSON.stringify([v.openPanel, v.routes, v.hud, v.gear, v.bag, v.basket, v.quests]);

/** Đưa một bảng lên khung và đặt focus vào mục được đánh dấu. */
export function show(stage: HTMLElement, el: HTMLElement): void {
  stage.append(el);
  el.querySelector<HTMLElement>('[data-focus]')?.focus({ preventScroll: true });
}

/** Giữ cho bảng trên khung luôn khớp với bảng và dữ liệu mà Game nói. */
export function createPanelHost(stage: HTMLElement, build: (view: GameView) => HTMLElement) {
  let key: string | null = null;
  let id: GameView['openPanel'] = null;
  let el: HTMLElement | null = null;
  /** Chỗ đang được chọn trước khi mở bảng, để đóng xong trả lại. */
  let opener: HTMLElement | null = null;
  return (view: GameView): void => {
    const next = keyOf(view);
    if (next === key) return;
    // Dựng lại cùng một bảng thì trả focus về đúng nút cũ, để người chơi bàn phím không bị lạc.
    const focused = el && id === view.openPanel ? [...el.querySelectorAll('button')].indexOf(el.ownerDocument.activeElement as HTMLButtonElement) : -1;
    if (!el && next !== null) opener = stage.ownerDocument.activeElement as HTMLElement | null;
    el?.remove();
    [key, id, el] = [next, view.openPanel, next === null ? null : build(view)];
    // phần bên dưới bảng không bấm, không chọn được
    for (const other of stage.children) other.toggleAttribute('inert', el !== null);
    if (!el) {
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      return;
    }
    show(stage, el);
    if (focused >= 0) el.querySelectorAll('button')[focused]?.focus({ preventScroll: true });
  };
}
