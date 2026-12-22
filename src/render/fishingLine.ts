// Dây, phao, dấu "!" và gợn sóng gợi ý. Vẽ theo khung 960x480, vị trí lấy từ core (nhân đôi).
import type { G } from '../art/brush.ts';
import type { Point } from '../core/types.ts';

function disc(g: G, x: number, y: number, rx: number, ry: number, color: string): void {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
}

/** Dây từ đầu cần tới phao. `biting` thì phao bị kéo giật xuống. */
export function drawFloat(g: G, tip: Point, at: Point, time: number, biting: boolean): void {
  const x = at.x * 2;
  const y = at.y * 2 + (biting ? 3 + Math.sin(time * 18) * 3 : Math.sin(time * 2) * 1.6);
  g.save();
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(255,255,255,0.9)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(tip.x, tip.y);
  g.quadraticCurveTo((tip.x + x) / 2 + 6, (tip.y + y) / 2 + 14, x, y);
  g.stroke();
  const ripple = biting ? (time * 2) % 1 : 0;
  disc(g, x, y + 2, 8 + Math.sin(time * 2) * 1.5 + ripple * 14, 2 + ripple * 3, `rgba(255,255,255,${0.45 * (1 - ripple * 0.7)})`);
  disc(g, x, y, 3.2, 4, '#ffffff');
  disc(g, x, y - 1.8, 3.2, 2.4, '#ff5a4a');
  g.restore();
}

/** Bong bóng "!" cạnh đầu khi cá cắn; `head` là điểm cạnh đầu trên khung. */
export function drawBite(g: G, head: Point, time: number): void {
  const y = head.y + Math.sin(time * 12) * 2;
  g.save();
  disc(g, head.x, y, 12, 12, '#fff6d8');
  g.strokeStyle = '#8a4b12';
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = '#cf332c';
  g.fillRect(head.x - 2, y - 8, 4, 10);
  g.fillRect(head.x - 2, y + 4, 4, 4);
  g.restore();
}

/** Gợn sóng trên mặt nước, chỉ chỗ câu gần nhất (AC-FR5.9). `at` theo hệ 480x240. */
export function drawRipples(g: G, at: Point, time: number): void {
  g.save();
  g.lineWidth = 1.6;
  g.strokeStyle = '#f1faf7';
  for (let i = 0; i < 3; i++) {
    const t = (time / 2.4 + i / 3) % 1;
    g.globalAlpha = 0.85 * (1 - t);
    g.beginPath();
    g.ellipse(at.x * 2, at.y * 2, 5 + t * 26, 2 + t * 8, 0, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
}
