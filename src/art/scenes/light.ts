// Lớp trời phủ lên cảnh: hoàng hôn, đêm, trăng, sao, cửa sổ và quầng đèn.
import { type G, glow, oval, rand, vertical } from '../brush.ts';
import { cityWindows, H, W } from './kit.ts';

/** Độ đậm của ráng chiều và của đêm, từ 0 tới 1. */
export interface Sky {
  dusk: number;
  night: number;
}
export interface Light {
  x: number;
  y: number;
  r: number;
  color: string;
  a: number;
}

const TINT = { dusk: ['#ffc2ae', '#ffdcc4', '#ffd2c4'], night: ['#2c3a80', '#6a68b0', '#7378bb'] } as const;

/** Cửa sổ sáng của thành phố, đã khoét bỏ phần bị các lớp phía trước che. */
export function cityLights(g: G, shore: number, fronts: { canvas: HTMLCanvasElement; x: number; y: number; w: number; h: number }[]): void {
  cityWindows(shore, (x, y) => {
    if (rand(x, y + 5) > 0.55 || y > shore - 24) return;
    g.fillStyle = rand(x, y + 9) > 0.3 ? 'rgba(255, 205, 120, 0.85)' : 'rgba(150, 205, 255, 0.7)';
    g.fillRect(x, y, 3, 3.4);
  });
  g.globalCompositeOperation = 'destination-out';
  for (const l of fronts) g.drawImage(l.canvas, l.x, l.y, l.w, l.h);
}

/** Canvas vẽ sẵn, cỡ `w`x`h` điểm ảnh, vẽ theo hệ 960x480. */
function layer(w: number, h: number, draw: (g: G) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d')!;
  g.scale(w / W, h / H);
  draw(g);
  return canvas;
}

/**
 * Lớp trời của một cảnh. Dải màu và quầng đèn chỉ dựng lại khi trời đổi (vài giây một lần lúc
 * chiều tối), mỗi khung hình chỉ chép lại, nên không tốn máy.
 */
export function skyPainter(shore: number, lights: Light[], city: HTMLCanvasElement) {
  let key = '';
  let layers: { tint: HTMLCanvasElement; veil: HTMLCanvasElement | null; glows: HTMLCanvasElement } | null = null;
  function build({ dusk, night }: Sky) {
    // dải màu đổi theo chiều dọc và mềm, nên vẽ cỡ nhỏ rồi kéo giãn
    const tint = layer(4, 120, (g) => {
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'multiply';
      for (const [name, k] of [['dusk', dusk], ['night', night]] as const) {
        const [a, b, c] = TINT[name];
        g.globalAlpha = k;
        g.fillStyle = vertical(g, 0, H, [[0, a], [0.45, b], [1, c]]);
        g.fillRect(0, 0, W, H);
      }
    });
    // ráng chiều phủ từ trời xuống mặt nước
    const s = shore / H;
    const veil = dusk
      ? layer(4, 120, (g) => {
          g.globalAlpha = dusk;
          g.fillStyle = vertical(g, 0, H, [[0, 'rgba(255, 118, 104, 0.62)'], [s * 0.9, 'rgba(255, 176, 104, 0.5)'], [s * 1.6, 'rgba(255, 170, 110, 0.24)'], [1, 'rgba(255, 140, 120, 0.12)']]);
          g.fillRect(0, 0, W, H);
        })
      : null;
    const glows = layer(W, H, (g) => {
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = Math.max(night, dusk * 0.4);
      for (const l of lights) glow(g, l.x, l.y, l.r, l.color, l.a);
      g.drawImage(city, 0, 0, W, H);
    });
    return { tint, veil, glows };
  }

  return (g: G, { dusk, night }: Sky, time: number): void => {
    if (!dusk && !night) return;
    const next = `${dusk.toFixed(2)} ${night.toFixed(2)}`;
    if (next !== key) [key, layers] = [next, build({ dusk, night })];
    const { tint, veil, glows } = layers!;
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.drawImage(tint, 0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    if (veil) g.drawImage(veil, 0, 0, W, H);
    if (night) {
      for (let i = 0; i < 46; i++) {
        g.globalAlpha = night * (0.45 + 0.4 * Math.sin(time * 1.5 + i * 2.4));
        oval(g, rand(i, 71) * W, rand(i, 72) * shore * 0.55, 1.1, 1.1, '#ffffff');
      }
      g.globalAlpha = night;
      glow(g, 560, shore * 0.24, 60, '#cfdcff', 0.55);
      oval(g, 560, shore * 0.24, 12, 12, '#fff8dc');
      oval(g, 556, shore * 0.24 - 3, 2.6, 2.2, 'rgba(214, 200, 160, 0.6)');
      oval(g, 564, shore * 0.24 + 4, 3.4, 2.8, 'rgba(214, 200, 160, 0.5)');
      g.globalAlpha = 1;
    }
    g.globalCompositeOperation = 'lighter';
    g.drawImage(glows, 0, 0, W, H);
    g.restore();
  };
}
