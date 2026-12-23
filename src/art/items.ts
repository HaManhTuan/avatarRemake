// Hình riêng của từng cần, mồi, đồ ăn và hồ (FR33), vẽ trên lưới 40x40.
import { box, type G, line, oval, shape, vertical } from './brush.ts';
import type { BaitId } from '../core/data/baits.ts';
import type { FoodId } from '../core/data/foods.ts';
import type { LakeId } from '../core/data/lakes.ts';
import type { RodId } from '../core/data/rods.ts';

export type ItemId = RodId | BaitId | FoodId | LakeId;

const INK = '#10303d';
const WHITE = '#ffffff';

function solid(g: G, d: string, fill: string | CanvasGradient, width = 2): void {
  g.strokeStyle = INK;
  g.lineWidth = width * 2;
  g.lineJoin = g.lineCap = 'round';
  g.stroke(new Path2D(d));
  shape(g, d, fill);
}
const disc = (g: G, x: number, y: number, r: number, fill: string) => (oval(g, x, y, r + 1.8, r + 1.8, INK), oval(g, x, y, r, r, fill));

/** Thân cần chéo từ góc dưới trái lên góc trên phải. */
function rod(g: G, body: string, shine: string, grip: string, extra: (g: G) => void): void {
  line(g, INK, 1.2, [36, 4], [36, 22]);
  line(g, INK, 7, [5, 35], [24, 16]);
  line(g, INK, 5, [22, 18], [36, 4]);
  line(g, body, 3.6, [6, 34], [24, 16]);
  line(g, body, 2, [22, 18], [35.5, 4.5]);
  line(g, shine, 1, [13, 26], [34, 5]);
  line(g, INK, 8, [5, 35], [12, 28]);
  line(g, grip, 4.6, [5, 35], [12, 28]);
  extra(g);
  oval(g, 36, 25, 3.6, 4.4, INK);
  oval(g, 36, 25, 2.2, 3, '#e2473f');
  oval(g, 36, 26.4, 2.1, 1.6, WHITE);
}
/** Đốt tre. */
const joints = (color: string) => (g: G) => {
  for (const [x, y] of [[17, 23], [23, 17], [29, 11]] as const) line(g, color, 1.8, [x - 2, y - 2], [x + 2, y + 2]);
};
const reel = (rim: string, core: string) => (g: G) => (line(g, INK, 3, [14, 26], [19, 31]), disc(g, 20, 32, 4.6, rim), oval(g, 20, 32, 2, 2, core), line(g, INK, 1.8, [20, 32], [25, 34]));

/** Khung tròn của một hồ. */
function lake(g: G, draw: () => void): void {
  oval(g, 20, 20, 18.4, 18.4, INK);
  g.save();
  g.beginPath();
  g.arc(20, 20, 16.8, 0, Math.PI * 2);
  g.clip();
  draw();
  g.restore();
}
const wave = (g: G, x: number, y: number, w = 6) => line(g, 'rgba(255,255,255,0.85)', 1.4, [x, y], [x + w, y]);

/** Cỡ lưới của mọi hình. */
export const ITEM_SIZE = 40;
export const ITEMS: Record<ItemId, (g: G) => void> = {
  bamboo_old: (g) => rod(g, '#c9a45a', '#ecd595', '#a87d3a', joints('#7d5a24')),
  bamboo_pro: (g) => rod(g, '#5fae4b', '#b7e59b', '#e2473f', joints('#2f6d2a')),
  iron_rod: (g) => rod(g, '#a9b5c4', '#f3f7fb', '#4a5a72', reel('#cfd8e3', '#5b6b84')),
  carbon_rod: (g) => rod(g, '#3b4256', '#4cc0e0', '#20a3c9', reel('#3b4256', '#4cc0e0')),
  vip_rod: (g) => {
    rod(g, '#ffc52e', '#fff3bd', '#a4346b', reel('#ffd34d', '#a4346b'));
    solid(g, 'M4 13 L3 4 L8 8 L11.5 2.5 L15 8 L20 4 L19 13 Z', '#ffd34d', 1.4);
    oval(g, 11.5, 9.6, 1.6, 1.6, '#e2473f');
  },

  rice: (g) => {
    solid(g, 'M5 21 L35 21 C35 31 29 36 20 36 C11 36 5 31 5 21 Z', '#4cc0e0');
    solid(g, 'M6.5 20 C6 13 11 13 12 11 C14 6 19 8 20 8 C23 5 28 8 28 12 C33 12 34 17 33.5 20 Z', WHITE);
    for (const [x, y, a] of [[12, 16, 0.5], [18, 12, -0.5], [24, 15, 0.7], [18, 18, 0], [28, 18, -0.6]] as const) oval(g, x, y, 2.4, 1.1, '#d6dde6', a);
    box(g, 6.6, 24, 26.8, 2.6, 1, WHITE);
  },
  worm: (g) => {
    for (const [c, w] of [[INK, 11], ['#f2867f', 7]] as const) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = g.lineJoin = 'round';
      g.stroke(new Path2D('M6 27 C8 12 16 14 18 23 C20 34 29 32 29 22 C29 16 30 12 33 10'));
    }
    for (const [x, y, dy] of [[10, 18, 2], [19, 28, -2], [29, 20, 2]] as const) line(g, '#c9564f', 1.4, [x - 2, y], [x + 2, y + dy]);
    oval(g, 32, 10, 1.1, 1.1, INK);
    oval(g, 35, 11, 1.1, 1.1, INK);
  },
  shrimp: (g) => {
    for (const [x, y] of [[15, 29], [20, 31], [25, 30]] as const) line(g, INK, 1.8, [x, y - 4], [x - 2, y + 4]);
    line(g, INK, 1.4, [9, 15], [3, 8], [9, 3]);
    line(g, INK, 1.4, [11, 13], [9, 7], [16, 3]);
    solid(g, 'M30 11 L37 4 L37.5 13 L33 16 Z', '#ff7a52');
    solid(g, 'M7 18 C9 10 19 8 25 10 C31 11 35 16 34 21 C33 29 23 32 13 28 C17 27 22 25 22 22 C20 20 12 24 7 18 Z', '#ff9e78');
    for (const d of ['M20 10 C22 14 23 17 22 21', 'M26 11 C28 15 28 20 26 26', 'M31 14 C32 18 31 22 30 25']) {
      g.strokeStyle = '#d95a34';
      g.lineWidth = 1.6;
      g.stroke(new Path2D(d));
    }
    oval(g, 12.5, 16, 1.6, 1.6, INK);
  },
  vip_bait: (g) => {
    solid(g, 'M9 16 L31 16 L33 33 C33 36 7 36 7 33 Z', vertical(g, 16, 36, [[0, '#8f6be0'], [1, '#5c3bab']]));
    solid(g, 'M8 10 L32 10 L32 16 L8 16 Z', '#ffd34d');
    shape(g, 'M20 18.5 L22.3 23.4 L27.6 24 L23.7 27.6 L24.8 32.9 L20 30.2 L15.2 32.9 L16.3 27.6 L12.4 24 L17.7 23.4 Z', '#ffd34d');
    for (const [x, y] of [[5, 7], [35, 6], [36, 24]] as const) shape(g, `M${x} ${y - 3} L${x + 1} ${y - 1} L${x + 3} ${y} L${x + 1} ${y + 1} L${x} ${y + 3} L${x - 1} ${y + 1} L${x - 3} ${y} L${x - 1} ${y - 1} Z`, '#ffb52e');
  },

  water: (g) => {
    solid(g, 'M15 11 L25 11 C25 14 29 15 29 19 L29 35 C29 37 11 37 11 35 L11 19 C11 15 15 14 15 11 Z', '#d9f3ff');
    shape(g, 'M11.6 20 L28.4 20 L28.4 35 C28 36.4 12 36.4 11.6 35 Z', '#6fcbf0');
    solid(g, 'M14.5 4 L25.5 4 L25.5 9 L14.5 9 Z', '#2f8be6');
    box(g, 11, 22, 18, 8, 0, WHITE);
    shape(g, 'M20 22.8 C22 25.4 22.8 26.4 22.8 27.2 C22.8 30 17.2 30 17.2 27.2 C17.2 26.4 18 25.4 20 22.8 Z', '#2f8be6');
  },
  bread: (g) => {
    solid(g, 'M4 25 C3 18 12 9 24 7 C33 6 38 10 36 16 C33 25 20 33 11 33 C6 33 4 30 4 25 Z', vertical(g, 7, 33, [[0, '#f3b45c'], [1, '#d58431']]));
    shape(g, 'M7 28 C14 27 28 20 35 15 C31 24 19 31 11 31 C9 31 7.6 30 7 28 Z', '#7cc653');
    line(g, '#e2473f', 2.6, [13, 28.6], [19, 26.4]);
    line(g, '#fff3cf', 2.4, [23, 24.4], [28, 21]);
    for (const x of [13, 20, 27]) line(g, '#a8601f', 1.8, [x, 17 - (x - 13) * 0.4], [x + 3, 13.5 - (x - 13) * 0.3]);
  },
  milk_tea: (g) => {
    line(g, INK, 5.6, [22, 13], [26, 2.5]);
    line(g, '#ff7fa0', 2.8, [22, 13], [26, 3]);
    solid(g, 'M11 13 L29 13 L26.5 36 L13.5 36 Z', '#d9a675');
    shape(g, 'M11 13 L29 13 L28.5 18 L11.5 18 Z', '#f3dcc0');
    for (const [x, y] of [[16, 33], [20.5, 33.4], [24.4, 32.6], [17.8, 29.4], [22.6, 29]] as const) oval(g, x, y, 1.9, 1.9, '#3a2320');
    solid(g, 'M9 10 L31 10 L31 13.4 L9 13.4 Z', WHITE, 1.6);
  },
  combo_lunch: (g) => {
    solid(g, 'M4 12 L36 12 L34 33 L6 33 Z', '#e2473f');
    box(g, 7, 14.5, 12, 16, 2, WHITE);
    box(g, 21, 14.5, 12, 7, 2, '#7cc653');
    box(g, 21, 23.5, 12, 7, 2, '#f3b45c');
    oval(g, 13, 22, 3.4, 3.4, '#e2473f');
    for (const x of [24, 27.4, 30.6]) oval(g, x, 18, 1.7, 1.7, '#4e9a31');
    oval(g, 27, 27, 4, 2.4, '#a8601f');
    line(g, INK, 3.4, [8, 7], [34, 4]);
    line(g, '#d39a5c', 1.6, [8, 7], [34, 4]);
  },
  energy_drink: (g) => {
    solid(g, 'M12 7 L28 7 L30 11 L30 32 L28 36 L12 36 L10 32 L10 11 Z', vertical(g, 7, 36, [[0, '#4b6be0'], [1, '#2a3f9e']]));
    box(g, 12, 5.6, 16, 3.4, 1, '#cfd8e3');
    oval(g, 20, 6.6, 3, 1, '#7c8ba3');
    box(g, 10.2, 31, 19.6, 2.6, 0, '#cfd8e3');
    shape(g, 'M22 12 L13.5 23 L19 23 L17 30 L26.5 19 L21 19 L24.5 12 Z', '#ffd34d');
  },

  lake_eco: (g) => lake(g, () => {
    g.fillStyle = '#86d356';
    g.fillRect(0, 0, 40, 40);
    box(g, 7, 9, 26, 22, 6, '#4db4de');
    for (const [x, y] of [[11, 14], [23, 13], [13, 28], [25, 27]] as const) wave(g, x, y, 5);
    box(g, 2, 17, 36, 7, 0, INK);
    box(g, 2, 18.2, 36, 4.6, 0, '#e2a55c');
    for (let x = 6; x < 38; x += 5) line(g, '#a86c2c', 1, [x, 18.4], [x, 22.6]);
  }),
  lake_deep: (g) => lake(g, () => {
    g.fillStyle = '#4db4de';
    g.fillRect(0, 0, 40, 40);
    for (const [x, y] of [[4, 14], [29, 12], [3, 23], [31, 21], [16, 8]] as const) wave(g, x, y);
    shape(g, 'M0 32 L11 31 C13 25 12 17 14 15 C16 12.6 24 12.6 26 15 C28 17 27 25 29 31 L40 32 L40 40 L0 40 Z', '#7ccb4b');
    box(g, 17, 17, 6, 23, 0, '#d5dce4');
    for (const [x, y] of [[13, 17], [12.6, 23], [12, 29], [27, 17], [27.4, 23], [28, 29]] as const) oval(g, x, y, 2.6, 2, '#a3b0ba'), oval(g, x, y - 0.5, 1.8, 1.1, '#e6ecef');
  }),
  lake_moon: (g) => lake(g, () => {
    g.fillStyle = '#86d356';
    g.fillRect(0, 0, 40, 40);
    oval(g, 20, 22, 15, 11, '#dfe5ec');
    oval(g, 20, 22, 11.5, 8, '#4db4de');
    for (const d of ['M20 23 C19 12 13 12 12.4 18', 'M20 23 C21 12 27 12 27.6 18', 'M20 23 L20 10']) {
      g.strokeStyle = WHITE;
      g.lineWidth = 1.8;
      g.lineCap = 'round';
      g.stroke(new Path2D(d));
    }
    oval(g, 20, 24, 4, 1.6, 'rgba(255,255,255,0.8)');
  }),
};
