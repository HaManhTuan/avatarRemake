import { SCENE_HEIGHT, SCENE_WIDTH } from '../core/index.ts';
import type { Arrow, Command } from '../core/types.ts';

/** Đổi click trên cảnh thành lệnh đi, theo hệ tọa độ của core. */
export function attach(scene: HTMLElement, dispatch: (command: Command) => void): void {
  scene.addEventListener('click', (e) => {
    const box = scene.getBoundingClientRect();
    dispatch({ type: 'walkTo', to: { x: ((e.clientX - box.left) / box.width) * SCENE_WIDTH, y: ((e.clientY - box.top) / box.height) * SCENE_HEIGHT } });
  });
}

/** Space là nút chính. Đang đứng trên một nút hay ô nhập thì để trình duyệt tự xử lý; giữ phím chỉ tính một lần. */
export function attachSpace(press: () => void): void {
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest('button, input, textarea, select')) return;
    e.preventDefault();
    if (!e.repeat) press();
  });
}

const ARROWS: Record<string, Arrow> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' };
/** Phím mũi tên hoặc WASD; phím lặp do giữ không tính (AC-FR8.7). */
export const arrowOf = ({ code, repeat }: { code: string; repeat: boolean }): Arrow | null => (repeat ? null : (ARROWS[code] ?? null));

/** Mũi tên và WASD thuộc về game, trừ khi đang ở ô nhập hay trong bảng. */
export function attachArrows(press: (key: Arrow) => void): void {
  window.addEventListener('keydown', (e) => {
    if (!ARROWS[e.code] || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest('input, textarea, select, [role="dialog"], [role="alertdialog"]')) return;
    e.preventDefault();
    const arrow = arrowOf(e);
    if (arrow) press(arrow);
  });
}
