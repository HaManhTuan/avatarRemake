// Hiệu ứng nạp năng lượng khi ăn uống (FR35): món bay tới miệng, vòng sáng chạy đầy quanh người, đốm sáng dồn vào ngực.
import { clamp, type G, glow, mix, oval, vertical } from './brush.ts';
import { drawCharacter } from './character.ts';
import { ITEM_SIZE, type ItemId, ITEMS } from './items.ts';
import type { Look } from './looks.ts';

export const CHARGE_SIZE = 128;
const C = CHARGE_SIZE / 2;
const R = 54;
/** Đoạn `from`–`to` của `t`, đổi ra 0–1 và làm mềm hai đầu. */
const part = (t: number, from: number, to: number) => {
  const p = clamp((t - from) / (to - from), 0, 1);
  return p * p * (3 - 2 * p);
};

/** Vẽ một thời điểm của hiệu ứng, `t` từ 0 tới 1; ở 1 là dáng cuối, vòng đã đầy. `still`: hình đứng yên, giữ món ăn ở góc để vẫn thấy ăn gì. */
export function drawCharge(g: G, look: Look, food: ItemId, t: number, still = false): void {
  const eat = still ? 0 : part(t, 0.02, 0.34);
  const fill = part(t, 0.3, 0.88);
  g.save();
  g.beginPath();
  g.arc(C, C, R - 5, 0, Math.PI * 2);
  g.clip();
  g.fillStyle = vertical(g, C - R, C + R, [[0, '#d8f3fb'], [1, '#9fdcc0']]);
  g.fillRect(0, 0, CHARGE_SIZE, CHARGE_SIZE);
  // năng lượng dâng lên sau lưng
  glow(g, C, CHARGE_SIZE - 8, 74, '#ffe27a', 0.25 + fill * 0.75);
  const scale = 1.02;
  drawCharacter(g, look, { x: C - 2, y: C + 76 * scale, scale }, { walked: 0, stride: 0, turn: 1, time: 0.6 + t * 0.7, expression: t < 0.2 ? 'IDLE_NORMAL' : t < 0.42 ? 'IDLE_YAWN' : 'CATCH_HAPPY' });
  for (let i = 0; i < 10; i++) {
    const p = clamp((t - 0.32 - i * 0.035) / 0.34, 0, 1);
    if (!p || p === 1) continue;
    const a = i * 2.4 + p * 1.6;
    const r = mix(R - 6, 6, p * p);
    g.globalAlpha = Math.sin(p * Math.PI);
    oval(g, C + Math.cos(a) * r, C + 26 + Math.sin(a) * r * 0.8 - p * 8, 3.2, 3.2, i % 2 ? '#ffffff' : '#ffd34d');
  }
  g.globalAlpha = 1;
  g.restore();

  ring(g, 1, 'rgba(16, 48, 61, 0.22)', 6);
  if (fill > 0) {
    ring(g, fill, '#69c244', 6);
    ring(g, fill, '#c9f59b', 2);
    const a = fill * Math.PI * 2 - Math.PI / 2;
    if (fill < 1) glow(g, C + Math.cos(a) * R, C + Math.sin(a) * R, 14, '#fff3a8', 1);
  }
  if (eat < 1) {
    const size = mix(50, 16, eat);
    g.save();
    g.globalAlpha = still ? 1 : 1 - part(t, 0.28, 0.34);
    g.translate(mix(94, C + 11, eat) - size / 2, mix(98, C + 10, eat) - Math.sin(eat * Math.PI) * 10 - size / 2);
    g.scale(size / ITEM_SIZE, size / ITEM_SIZE);
    ITEMS[food](g);
    g.restore();
  }
}

function ring(g: G, amount: number, color: string, width: number): void {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(C, C, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * amount);
  g.stroke();
}
