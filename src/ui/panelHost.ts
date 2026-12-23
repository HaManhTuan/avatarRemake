import type { GameView } from '../core/types.ts';

/** Đổi khi bảng đang mở hoặc dữ liệu nó có thể đang hiện đổi; `null` là không có bảng. */
const keyOf = (v: GameView) => v.openPanel && JSON.stringify([v.openPanel, v.routes, v.hud, v.gear, v.bag, v.basket, v.quests, v.settings, v.player?.gender, v.player?.outfitId]);

/** Đưa một bảng lên khung và đặt focus vào mục được đánh dấu. */
export function show(stage: HTMLElement, el: HTMLElement): void {
  stage.append(el);
  el.querySelector<HTMLElement>('[data-focus]')?.focus({ preventScroll: true });
}

type Choice = HTMLButtonElement | HTMLTextAreaElement;
/** Những chỗ trong bảng giữ được focus khi dựng lại. */
const choices = (el: HTMLElement) => [...el.querySelectorAll<Choice>('button, textarea')];

/** Dựng bảng đang mở. `redraw` để bảng tự xin dựng lại khi chỉ cách xem đổi, ví dụ đổi mục. */
export type BuildPanel = (view: GameView, redraw: () => void) => HTMLElement;

/** Giữ cho bảng trên khung luôn khớp với bảng và dữ liệu mà Game nói. `around` là HUD và thanh dưới, bị khóa cùng cảnh khi có bảng. */
export function createPanelHost(stage: HTMLElement, build: BuildPanel, around: HTMLElement[] = []): (view: GameView) => void {
  let key: string | null = null;
  let id: GameView['openPanel'] = null;
  let el: HTMLElement | null = null;
  /** Chỗ đang đứng trong cửa hàng lúc sang bước hỏi lại, để lùi về thì trả lại. */
  let shop: { focused: number; held?: string; scroll: number } | null = null;
  /** Chỗ đang được chọn trước khi mở bảng, để đóng xong trả lại. */
  let opener: HTMLElement | null = null;
  // nghe ở cả trang: bấm chuột ra ngoài bảng rồi thì Esc vẫn đóng được
  stage.ownerDocument.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !el) return;
    e.preventDefault();
    el.querySelector<HTMLElement>('.panel-close')!.click();
  });
  function render(view: GameView, force = false): void {
    const next = keyOf(view);
    if (next === key && !force) return;
    // Dựng lại cùng một bảng thì trả focus về đúng nút cũ, để người chơi bàn phím không bị lạc.
    const active = el?.ownerDocument.activeElement as Choice | null | undefined;
    let focused = el && id === view.openPanel ? choices(el).indexOf(active!) : -1;
    let { once, key: held } = focused >= 0 ? active!.dataset : {};
    // đang nghỉ thì chỉ số đổi 3 giây một lần: dựng lại cùng một mục mà không giữ chỗ cuộn thì danh sách nhảy về đầu
    const top = (id === view.openPanel && el?.querySelector('.panel-body')?.scrollTop) || 0;
    let scroll = force ? 0 : top;
    const was = el?.dataset.step;
    const same = id === view.openPanel;
    if (!el && next !== null) opener = stage.ownerDocument.activeElement as HTMLElement | null;
    el?.remove();
    [key, id, el] = [next, view.openPanel, next === null ? null : build(view, () => render(view, true))];
    // phần bên dưới bảng không bấm, không chọn được
    for (const other of [...stage.children, ...around]) other.toggleAttribute('inert', el !== null);
    if (!el) {
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      return;
    }
    if (el.dataset.step !== was && same) {
      if (el.dataset.step) {
        // sang bước hỏi lại: nhớ chỗ cũ, để nút chọn sẵn của bảng mới được chọn
        shop = { focused, held, scroll: top };
        focused = -1;
      } else if (shop) {
        ({ focused, held, scroll } = shop);
        once = undefined;
      }
    }
    show(stage, el);
    if (scroll) el.querySelector('.panel-body')!.scrollTop = scroll;
    if (focused < 0) return;
    // nút cũ đã mờ hoặc không còn thì chọn chính bảng: nhảy sang nút khác thì Enter thêm lần nữa sẽ mua nhầm
    const all = choices(el);
    const button = held === undefined ? all[focused] : all.find((b) => b.dataset.key === held);
    (button && !button.disabled && once === undefined ? button : el).focus({ preventScroll: true });
    // khung chữ để tự chép thì bôi đen lại, không thì Ctrl+C chép được mỗi khoảng trống
    if (button && 'select' in button) button.select();
  }
  return (view) => render(view);
}
