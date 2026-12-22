import { SCENE_HEIGHT, SCENE_WIDTH } from '../core/index.ts';
import type { Command } from '../core/types.ts';

/** Đổi click trên cảnh thành lệnh đi, theo hệ tọa độ của core. */
export function attach(scene: HTMLElement, dispatch: (command: Command) => void): void {
  scene.addEventListener('click', (e) => {
    const box = scene.getBoundingClientRect();
    dispatch({ type: 'walkTo', to: { x: ((e.clientX - box.left) / box.width) * SCENE_WIDTH, y: ((e.clientY - box.top) / box.height) * SCENE_HEIGHT } });
  });
}
