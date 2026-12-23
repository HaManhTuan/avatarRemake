// Bong bóng cạnh đầu của BR13, vẽ sau lớp trời nên ban đêm vẫn rõ.
import type { G } from './brush.ts';
import type { Box } from './index.ts';
import type { Bubble, Facing, Point } from '../core/types.ts';

const R = 12;

/** Cạnh đầu, phía sau lưng, không đè lên tên và cần. `feet` theo khung 960x480. */
export const bubbleAt = (feet: Point, scale: number, facing: Facing): Point => ({
  x: feet.x + (facing === 'left' ? 38 : -38) * scale,
  y: feet.y - 92 * scale,
});

function disc(g: G, x: number, y: number, r: number, color: string): void {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

function path(g: G, d: string, color: string): void {
  g.fillStyle = color;
  g.fill(new Path2D(d));
}

const ICONS: Record<NonNullable<Bubble>, (g: G) => void> = {
  bite(g) {
    g.fillStyle = '#cf332c';
    g.fillRect(-2, -8, 4, 10);
    g.fillRect(-2, 4, 4, 4);
  },
  zzz(g) {
    g.fillStyle = '#4a5fc1';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '800 12px system-ui, sans-serif';
    g.fillText('Z', -3, 2);
    g.font = '800 8px system-ui, sans-serif';
    g.fillText('z', 5, -4);
  },
  water: (g) => path(g, 'M0 -8 C4 -2 6 1 6 3 A6 6 0 0 1 -6 3 C-6 1 -4 -2 0 -8 Z', '#3fa9f5'),
  // đùi gà: khúc xương và phần thịt
  food(g) {
    path(g, 'M0 1 L6 7 L4.5 8.500 L-1.5 2.500 Z', '#e8d9c0');
    disc(g, 6.4, 6.4, 2, '#e8d9c0');
    path(g, 'M-7 -5 C-4 -10 5 -8 5 -1 C5 4 -1 6 -4 3 C-8 1 -9 -2 -7 -5 Z', '#c4682f');
  },
  happy(g) {
    const star = (x: number, y: number, r: number) =>
      path(g, `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`, '#f0a81c');
    star(-2, 1, 8);
    star(6, -5, 4);
  },
  sad(g) {
    for (const x of [-6, 0, 6]) disc(g, x, 1, 2.2, '#6b7391');
  },
};

/** `at` là tâm bong bóng. Trả ô đã vẽ. */
export function drawBubble(g: G, at: Point, bubble: NonNullable<Bubble>, time: number): Box {
  const y = at.y + Math.sin(time * (bubble === 'bite' ? 12 : 3)) * 2;
  g.save();
  disc(g, at.x, y, R, '#fff6d8');
  g.strokeStyle = '#8a4b12';
  g.lineWidth = 2;
  g.stroke();
  g.translate(at.x, y);
  ICONS[bubble](g);
  g.restore();
  return { text: bubble, x: at.x - R - 1, y: y - R - 1, w: R * 2 + 2, h: R * 2 + 2 };
}
