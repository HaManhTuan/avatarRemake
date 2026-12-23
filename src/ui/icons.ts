import { box, type G, line, oval, shape } from '../art/brush.ts';

const INK = '#10303d';
const WHITE = '#ffffff';
const YELLOW = '#ffd34d';
const GOLD = '#d99a1c';
const RED = '#e2473f';
const WOOD = '#d39a5c';
const PINK = '#ff9f9a';
const BLUE = '#4cc0e0';
const GREEN = '#66c05a';
const GREY = '#c5ccd4';

/** Hình kín có viền sẫm. */
function solid(g: G, d: string, fill: string): void {
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.lineJoin = 'round';
  g.stroke(new Path2D(d));
  shape(g, d, fill);
}
const disc = (g: G, x: number, y: number, r: number, fill: string) => (oval(g, x, y, r + 0.6, r + 0.6, INK), oval(g, x, y, r, r, fill));
const arrow = (turn: number) => (g: G) => {
  g.translate(5, 5);
  g.rotate((turn * Math.PI) / 2);
  g.translate(-5, -5);
  solid(g, 'M1 5 L5 1 L5 3 L9 3 L9 7 L5 7 L5 9 Z', WHITE);
};
const speaker = (g: G) => solid(g, 'M1 3.5 L3 3.5 L5.5 1 L5.5 9 L3 6.5 L1 6.5 Z', WHITE);

/** Vẽ trên lưới 10x10 (cá: 14x8). */
const DRAW = {
  coin: (g: G) => (disc(g, 5, 5, 4, YELLOW), disc(g, 5, 5, 2, GOLD)),
  stamina: (g: G) => solid(g, 'M5 0.7 L2 5.5 L4.5 5.5 L3.5 9.3 L8 4 L5.5 4 L7.5 0.7 Z', YELLOW),
  hunger: (g: G) => {
    solid(g, 'M2 4.5 C2 0 8 0 8 4.5 Z', WHITE);
    solid(g, 'M1 4.5 L9 4.5 C9 8 7.5 9.2 5 9.2 C2.5 9.2 1 8 1 4.5 Z', RED);
  },
  rod: (g: G) => (line(g, INK, 2, [1.5, 9], [9, 1]), line(g, WOOD, 1, [1.5, 9], [9, 1]), disc(g, 3.5, 6.5, 1.2, GREY), line(g, INK, 0.5, [9, 1], [9, 6]), disc(g, 9, 7, 0.9, RED)),
  bait: (g: G) => (line(g, INK, 3, [2, 2.5], [5, 3], [4, 6], [8, 8]), line(g, PINK, 1.8, [2, 2.5], [5, 3], [4, 6], [8, 8])),
  basket: (g: G) => {
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(5, 4.5, 3.3, Math.PI, 0);
    g.stroke();
    solid(g, 'M1 4.5 L9 4.5 L8 9.3 L2 9.3 Z', WOOD);
    line(g, '#8a5630', 0.6, [1.5, 6.8], [8.5, 6.8]);
  },
  bag: (g: G) => (line(g, INK, 1.2, [3.5, 3], [3.5, 1], [6.5, 1], [6.5, 3]), box(g, 0.8, 2.4, 8.4, 7.2, 2.4, INK), box(g, 1.4, 3, 7.2, 6, 2, RED), box(g, 3, 5.4, 4, 2.4, 0.8, YELLOW)),
  quest: (g: G) => {
    box(g, 1, 0.5, 7.5, 9, 1.4, INK);
    box(g, 1.6, 1.1, 6.3, 7.8, 1, WHITE);
    for (const y of [3, 5]) line(g, INK, 0.7, [3, y], [6.5, y]);
    line(g, GREEN, 1.4, [5, 7], [6.5, 8.5], [9.3, 5]);
  },
  hat: (g: G) => (disc(g, 5, 7, 2.6, PINK), solid(g, 'M0.8 6 L5 0.8 L9.2 6 Z', YELLOW), disc(g, 4, 7.4, 0.3, INK), disc(g, 6, 7.4, 0.3, INK)),
  food: (g: G) => {
    for (const x of [3, 5.5]) line(g, WHITE, 0.8, [x, 3], [x + 0.8, 2], [x, 0.8]);
    solid(g, 'M1 4.5 L9 4.5 C9 7.5 7.5 9 5 9 C2.5 9 1 7.5 1 4.5 Z', RED);
    box(g, 1, 4.6, 8, 1.2, 0, WHITE);
  },
  sell: (g: G) => (disc(g, 5, 2.2, 1.6, YELLOW), line(g, INK, 0.9, [1, 4], [9, 4]), line(g, INK, 0.9, [5, 4], [5, 9]), solid(g, 'M0.8 6.5 L4 6.5 C4 8.5 0.8 8.5 0.8 6.5 Z', BLUE), solid(g, 'M6 6.5 L9.2 6.5 C9.2 8.5 6 8.5 6 6.5 Z', YELLOW), line(g, INK, 1.4, [2.5, 9.3], [7.5, 9.3])),
  sound: (g: G) => {
    speaker(g);
    for (const r of [1.8, 3.4]) {
      g.strokeStyle = INK;
      g.lineWidth = 0.9;
      g.beginPath();
      g.arc(5.8, 5, r, -0.8, 0.8);
      g.stroke();
    }
  },
  mute: (g: G) => (speaker(g), line(g, RED, 1.4, [6.8, 3.5], [9.5, 6.5]), line(g, RED, 1.4, [9.5, 3.5], [6.8, 6.5])),
  reset: (g: G) => {
    for (const [color, width] of [[INK, 2.6], [YELLOW, 1.3]] as const) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.arc(5, 5.3, 3.2, -0.6, 4.2);
      g.stroke();
    }
    solid(g, 'M5.2 0.6 L9.4 2.4 L6 5 Z', YELLOW);
  },
  help: (g: G) => {
    disc(g, 5, 5, 4, BLUE);
    line(g, INK, 1.3, [3.6, 3.8], [4.1, 2.9], [5, 2.6], [6, 3], [6.3, 3.9], [5.8, 4.7], [5, 5.2], [5, 5.9]);
    oval(g, 5, 7.6, 0.75, 0.75, INK);
  },
  shirt: (g: G) => solid(g, 'M3.4 1.2 C4 2.4 6 2.4 6.6 1.2 L9.3 2.8 L8.2 5.2 L7.3 4.7 L7.3 9 L2.7 9 L2.7 4.7 L1.8 5.2 L0.7 2.8 Z', GREEN),
  chart: (g: G) => (box(g, 0.8, 5, 2.4, 4.2, 0.6, INK), box(g, 3.8, 2.8, 2.4, 6.4, 0.6, INK), box(g, 6.8, 0.8, 2.4, 8.4, 0.6, INK), box(g, 1.4, 5.6, 1.2, 3, 0.3, BLUE), box(g, 4.4, 3.4, 1.2, 5.2, 0.3, YELLOW), box(g, 7.4, 1.4, 1.2, 7.2, 0.3, GREEN)),
  bus: (g: G) => (box(g, 0.6, 1.6, 8.8, 6.4, 1.6, INK), box(g, 1.2, 2.2, 7.6, 5.2, 1.1, '#f0344f'), box(g, 1.8, 2.9, 2, 1.9, 0.4, WHITE), box(g, 4.2, 2.9, 2, 1.9, 0.4, WHITE), box(g, 6.6, 2.9, 1.8, 1.9, 0.4, WHITE), disc(g, 3, 8, 0.9, GREY), disc(g, 7, 8, 0.9, GREY)),
  more: (g: G) => {
    for (const y of [2, 5, 8]) line(g, INK, 2.2, [1.2, y], [8.8, y]), line(g, WHITE, 1, [1.2, y], [8.8, y]);
  },
  fish: (g: G) => (solid(g, 'M0.8 4 C3 0.5 8 0.5 10.5 3.2 L13.2 1 L13.2 7 L10.5 4.8 C8 7.5 3 7.5 0.8 4 Z', YELLOW), disc(g, 3.4, 3.2, 0.6, INK), line(g, GOLD, 0.7, [6, 2.4], [7, 4], [6, 5.6])),
  hook: (g: G) => {
    for (const [color, width] of [[INK, 2.4], [GREY, 1.2]] as const) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(6, 1);
      g.lineTo(6, 6);
      g.arc(3.8, 6, 2.2, 0, Math.PI);
      g.lineTo(3, 5);
      g.stroke();
    }
  },
  float: (g: G) => (line(g, INK, 1.2, [5, 0.5], [5, 3]), solid(g, 'M2 5.5 C2 1.5 8 1.5 8 5.5 Z', RED), solid(g, 'M2 5.5 L8 5.5 C8 8 6 8.8 5 9.5 C4 8.8 2 8 2 5.5 Z', WHITE)),
  left: arrow(0),
  up: arrow(1),
  right: arrow(2),
  down: arrow(3),
} satisfies Record<string, (g: G) => void>;

export type IconName = keyof typeof DRAW;
export type Dir = 'left' | 'up' | 'down' | 'right';

/** Biểu tượng nét mịn. Chỉ để trang trí: tên nằm ở chữ bên cạnh. */
export function icon(name: IconName, scale = 2): HTMLCanvasElement {
  const [w, h] = name === 'fish' ? [14, 8] : [10, 10];
  const c = document.createElement('canvas');
  // vẽ dư điểm ảnh để còn nét khi khung phóng lên
  c.width = w * scale * 3;
  c.height = h * scale * 3;
  const g = c.getContext('2d')!;
  g.scale(scale * 3, scale * 3);
  DRAW[name](g);
  c.className = 'icon';
  c.style.width = `${w * scale}px`;
  c.setAttribute('aria-hidden', 'true');
  return c;
}
