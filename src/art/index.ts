/** Cửa duy nhất vào phần hình cho game. Cách vẽ khớp, vẽ sẵn lớp cảnh và cache đều nằm sau đây. */
import type { SceneId } from '../core/save.ts';
import { bakeScene, type SceneArt } from './bakeScene.ts';
import { type G, shape } from './brush.ts';
import { drawCharacter } from './character.ts';
import type { Look } from './looks.ts';
import { FONT } from './scenes/kit.ts';

export { drawCharacter, type Motion } from './character.ts';
export type { Look } from './looks.ts';
export { drawBus } from './scenes/bus.ts';
export type { Sky } from './scenes/light.ts';
export { layoutOf, sceneProps } from './layout.ts';

export interface Box {
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Tên trên đầu; (x, y) là giữa đáy chữ. Trả ô chữ đã vẽ. */
export function drawName(g: G, text: string, x: number, y: number, color = '#ffffff'): Box {
  g.font = `700 13px ${FONT}`;
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.lineWidth = 4;
  g.strokeStyle = 'rgba(38, 46, 82, 0.9)';
  g.strokeText(text, x, y);
  g.fillStyle = color;
  g.fillText(text, x, y);
  const w = g.measureText(text).width + 4;
  return { text, x: x - w / 2, y: y - 12, w, h: 16 };
}

/** Mũi tên vàng nhấp nhô chỉ xuống một chỗ vào được, có chữ ở trên. */
export function drawArrow(g: G, text: string, x: number, y: number, time: number): Box {
  const dy = Math.sin(time * 4) * 3;
  g.font = `800 14px ${FONT}`;
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.lineWidth = 4;
  g.strokeStyle = '#8a4b12';
  g.strokeText(text, x, y - 6);
  g.fillStyle = '#ffe34d';
  g.fillText(text, x, y - 6);
  const p = `M${x - 5} ${y + dy} L${x + 5} ${y + dy} L${x + 5} ${y + 8 + dy} L${x + 11} ${y + 8 + dy} L${x} ${y + 19 + dy} L${x - 11} ${y + 8 + dy} L${x - 5} ${y + 8 + dy} Z`;
  g.strokeStyle = '#b86a14';
  g.lineWidth = 3;
  g.stroke(new Path2D(p));
  shape(g, p, '#ffd21f');
  const w = Math.max(22, g.measureText(text).width + 4);
  return { text, x: x - w / 2, y: y - 19, w, h: 41 };
}

/** Vẽ một nhân vật đứng giữa khung xem trước. Cỡ khung lấy từ thuộc tính width/height lúc gọi lần đầu. */
export function drawLook(canvas: HTMLCanvasElement, look: Look, time = 1): void {
  if (!canvas.dataset.size) {
    const { width, height } = canvas;
    canvas.dataset.size = `${width} ${height}`;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.width = width * 3;
    canvas.height = height * 3;
  }
  const [w, h] = canvas.dataset.size.split(' ').map(Number) as [number, number];
  const g = canvas.getContext('2d')!;
  g.setTransform(3, 0, 0, 3, 0, 0);
  g.clearRect(0, 0, w, h);
  const scale = Math.min(w / 90, h / 145);
  drawCharacter(g, look, { x: w / 2, y: h - 8 * scale, scale }, { walked: 0, stride: 0, turn: 1, time });
}

let current: { key: string; art: SceneArt } | null = null;
/** Chỉ giữ lớp vẽ sẵn của cảnh đang đứng, để không tốn bộ nhớ cho cả 4 cảnh. */
export function sceneArt(id: SceneId, px: number): SceneArt {
  const key = `${id}@${px}`;
  if (current?.key !== key) current = { key, art: bakeScene(id, px) };
  return current.art;
}

