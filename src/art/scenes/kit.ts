// Vật và nền dùng chung cho các cảnh. Mọi hàm nhận chỗ đặt từ bên ngoài.
import type { Rect } from '../../core/data/scenes.ts';
import { box, type G, glow, horizontal, line, oval, rand, shape, vertical } from '../brush.ts';

export const W = 960;
export const H = 480;
const INK = 'rgba(38, 44, 84, 0.18)';
export const FONT = "'Segoe UI', 'Noto Sans', 'DejaVu Sans', sans-serif";

// ---- Thành phố ở xa ----
const TOWERS = [[14, 46, 118, 2], [70, 34, 84, 0], [112, 40, 138, 1], [160, 48, 96, 0], [216, 36, 122, 2], [262, 40, 74, 0], [330, 44, 104, 1], [384, 36, 70, 0], [440, 50, 128, 0], [498, 38, 92, 2], [560, 44, 112, 0], [612, 34, 80, 1], [668, 42, 92, 0], [716, 38, 134, 1], [760, 50, 104, 2], [818, 34, 146, 0], [858, 48, 98, 0], [912, 40, 126, 2]] as const;

function windows(x: number, base: number, w: number, h: number, top: number, put: (x: number, y: number) => void): void {
  for (let y = base - h + (top ? w * 0.6 : 7); y < base - 8; y += 7) for (let xx = x + 4; xx < x + w - 5; xx += 6) if (rand(xx, y) > 0.35) put(xx, y);
}
function cloud(g: G, x: number, y: number, s: number): void {
  g.fillStyle = vertical(g, y - 20 * s, y + 12 * s, [[0, '#ffffff'], [1, 'rgba(255,255,255,0.6)']]);
  g.beginPath();
  for (const [dx, dy, r] of [[-34, 4, 12], [-16, -4, 17], [6, -9, 20], [28, -1, 15], [44, 5, 10]] as const) g.ellipse(x + dx * s, y + dy * s, r * s * 1.15, r * s * 0.85, 0, 0, 7), g.closePath();
  g.fill();
}
export function foliage(g: G, x: number, y: number, r: number, i: number): void {
  const [dark, mid, light] = ['#2f9455', '#55b84c', '#a5e25f'];
  const puffs = [[-0.7, 0.1, 0.62], [0.7, 0.12, 0.6], [0, -0.35, 0.8], [-0.35, 0.3, 0.6], [0.38, 0.32, 0.6]] as const;
  for (const [dx, dy, k] of puffs) oval(g, x + dx * r, y + dy * r + r * 0.12, r * k, r * k * 0.92, dark);
  for (const [dx, dy, k] of puffs) {
    const [cx, cy, rr] = [x + dx * r, y + dy * r, r * k * 0.93];
    oval(g, cx, cy, rr, rr * 0.88, vertical(g, cy - rr, cy + rr, [[0, light], [0.55, mid], [1, dark]]));
  }
  if (r > 18)
    for (let n = 0; n < r; n++) {
      const [a, d] = [rand(i, n) * 6.28, Math.sqrt(rand(i, n + 60)) * r * 0.95];
      oval(g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 4.6, 2.2, Math.sin(a) < 0.1 ? 'rgba(214, 248, 150, 0.6)' : 'rgba(28, 116, 66, 0.28)', a);
    }
}
/** Tòa nhà thấp lại khi đường chân trời cao lên. */
const towerHeight = (shore: number, h0: number): number => h0 * (shore / 190) * 0.86;
/** Gọi `put` cho từng ô cửa sổ của thành phố ở cảnh có đường chân trời `shore`. */
export function cityWindows(shore: number, put: (x: number, y: number) => void): void {
  for (const [x, w, h0, top] of TOWERS) windows(x, shore, w, towerHeight(shore, h0), top, put);
}

export const far = (shore: number) => (g: G): void => {
  const k = shore / 190;
  g.fillStyle = vertical(g, 0, shore, [[0, '#4db5f5'], [0.6, '#a6dffb'], [1, '#e6f8ff']]);
  g.fillRect(0, 0, W, shore);
  glow(g, 700, shore * 0.55, 190 * k, '#fffbe0', 0.8);
  for (const [x, y, s] of [[150, 0.3, 1.1], [420, 0.42, 0.8], [640, 0.2, 0.7], [880, 0.36, 1]] as const) cloud(g, x, shore * y, s * Math.min(1, k + 0.15));
  for (let i = 0; i < 34; i++) box(g, i * 30 - 12, shore - (40 + rand(i, 1) * 60) * k, 20 + rand(i) * 14, 110 * k, [3, 3, 0, 0], '#cfe6f4');
  TOWERS.forEach(([x, w, h0, top], i) => {
    const h = towerHeight(shore, h0);
    box(g, x, shore - h, w, h, top === 1 ? [w / 2, w / 2, 0, 0] : top === 2 ? [2, w * 0.7, 0, 0] : [3, 3, 0, 0], vertical(g, shore - h, shore, [[0, ['#9cc3e6', '#a9b8ec', '#92cbdc'][i % 3]!], [1, '#d3e6f3']]));
    g.fillStyle = 'rgba(255, 255, 255, 0.6)';
    windows(x, shore, w, h, top, (xx, y) => g.fillRect(xx, y, 3, 3.4));
  });
  box(g, 0, shore - 9, W, 9, 0, vertical(g, shore - 9, shore, [[0, '#a5e25f'], [1, '#55b84c']]));
  for (let i = 0; i < 38; i++) {
    const [x, r] = [i * 26 + rand(i, 3) * 12, (9 + rand(i, 5) * 6) * Math.max(0.75, k)];
    if (i % 2) box(g, x - 1.5, shore - 12, 3, 10, 1, '#8a6a58');
    foliage(g, x, shore - (i % 2 ? 13 : 5) - r * 0.5, r, i);
  }
  box(g, 0, shore - 1, W, 3, 0, '#8fa9b0');
};

// ---- Nước ----
export function ripples(g: G, x0: number, x1: number, y0: number, y1: number, time: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const k = rand(i, 1);
    const [y, w] = [y0 + 5 + k * (y1 - y0 - 10), x1 - x0];
    const x = x0 + ((rand(i, 2) * (w + 80) + time * (3 + k * 7)) % (w + 80)) - 40;
    const a = 0.5 + 0.5 * Math.sin(time * (1 + rand(i, 3)) + i);
    const len = 8 + rand(i, 4) * 24;
    line(g, `rgba(240, 253, 255, ${(a * 0.65).toFixed(3)})`, 1.6, [x, y], [x + len / 2, y - 1.4], [x + len, y]);
  }
}
export const reflect = (g: G, img: HTMLCanvasElement, shore: number, bottom: number, time: number, px: number) => {
  for (let y = 0; y < bottom - shore; y += 2) {
    const k = y / (bottom - shore);
    const wave = Math.sin((y * 0.34) / (0.4 + k) + time * 1.7) * (0.6 + k * 4);
    g.drawImage(img, 0, Math.max(0, shore - 3 - y * 1.3) * px, W * px, 2 * px, wave - 5, shore + y, W + 10, 2.6);
  }
  g.fillStyle = vertical(g, shore, bottom, [[0, 'rgba(150, 218, 240, 0.5)'], [0.5, 'rgba(96, 198, 236, 0.78)'], [1, 'rgba(62, 176, 226, 0.94)']]);
  g.fillRect(0, shore, W, bottom - shore);
};

// ---- Mặt đất ----
export function lawn(g: G, y0: number, y1: number): void {
  g.fillStyle = vertical(g, y0, y1, [[0, '#9fe054'], [1, '#76c945']]);
  g.fillRect(0, y0, W, y1 - y0);
}
export function tufts(g: G, x0: number, y0: number, x1: number, y1: number, n: number, seed: number): void {
  for (let i = 0; i < n; i++) {
    const [x, y] = [x0 + rand(i, seed) * (x1 - x0), y0 + rand(i, seed + 1) * (y1 - y0)];
    const kind = i % 4;
    if (kind === 0) {
      oval(g, x, y + 1.5, 8, 4.6, 'rgba(60, 120, 60, 0.35)');
      oval(g, x, y, 7.5, 4.6, vertical(g, y - 5, y + 5, [[0, '#ffffff'], [1, '#c2cdd2']]));
    } else if (kind === 1) for (const [dx, c] of [[0, '#ffffff'], [6, '#ffd94d']] as const) (oval(g, x + dx, y - dx / 3, 2.6, 2.6, c), oval(g, x + dx, y - dx / 3, 1, 1, '#ff9d3c'));
    else for (const d of [-3, 0, 3]) line(g, kind === 2 ? '#4fa63a' : '#c4f07c', 1.5, [x + d * 0.5, y], [x + d * 1.4, y - 6 + Math.abs(d) * 0.5]);
  }
}
/** Lối lát đá xám vuông như khu phố cũ, vài viên sáng tối khác nhau và cỏ mọc ở khe. */
export function paving(g: G, x: number, y: number, w: number, h: number, seed: number): void {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = '#b9bfca';
  g.fillRect(x, y, w, h);
  for (let yy = y, r = 0; yy < y + h; yy += 26, r++)
    for (let xx = x, c = 0; xx < x + w; xx += 36, c++) {
      const n = rand(r * 31 + c, seed);
      box(g, xx + 1, yy + 1, 34, 24, 3, n > 0.8 ? '#e4e8ee' : n < 0.16 ? '#c6ccd7' : '#d5dae2');
      box(g, xx + 2, yy + 1.6, 32, 2, 1, 'rgba(255,255,255,0.55)');
      if (rand(c, seed + r) > 0.9) for (const d of [-3, 0, 3]) line(g, '#5db544', 1.6, [xx + d * 0.5, yy + 1], [xx + d * 1.5, yy - 6]);
    }
  g.restore();
}
export const curb = (g: G, x: number, y: number, w: number, h: number) => box(g, x, y, w, h, 2, w > h ? vertical(g, y, y + h, [[0, '#f7f9fb'], [1, '#aab3c0']]) : horizontal(g, x, x + w, [[0, '#f7f9fb'], [1, '#aab3c0']]));

// ---- Vật thể ----
export function bush(g: G, x: number, y: number, r: number, i: number): void {
  oval(g, x, y, r * 1.1, 5, INK);
  oval(g, x, y - r * 0.8, r, r * 0.92, vertical(g, y - r * 1.8, y, [[0, '#b5ea62'], [0.5, '#5fbf49'], [1, '#2f9455']]));
  for (let n = 0; n < 16; n++) oval(g, x + (rand(i, n) - 0.5) * r * 1.5, y - r * 0.8 + (rand(i, n + 20) - 0.5) * r * 1.3, 3.4, 1.7, n % 2 ? 'rgba(222, 250, 160, 0.6)' : 'rgba(28, 116, 66, 0.3)', rand(i, n + 40) * 3);
}
/** Đèn đường ba bóng. */
export function lamp(g: G, x: number, y: number, h = 128): void {
  oval(g, x, y, 17, 4.5, INK);
  box(g, x - 10, y - 12, 20, 13, [5, 5, 2, 2], '#4d6b78');
  box(g, x - 3, y - h, 6, h - 8, 3, horizontal(g, x - 3, x + 3, [[0, '#4d6b78'], [0.5, '#8fb0ba'], [1, '#4d6b78']]));
  line(g, '#4d6b78', 3.4, [x - 18, y - h + 12], [x - 14, y - h + 20], [x, y - h + 22], [x + 14, y - h + 20], [x + 18, y - h + 12]);
  for (const [dx, dy] of [[-18, 0], [18, 0], [0, -14]] as const) {
    box(g, x + dx - 7, y - h + dy - 8, 14, 20, [4, 4, 6, 6], vertical(g, y - h + dy - 8, y - h + dy + 12, [[0, '#ffffff'], [1, '#ffe7a8']]));
    box(g, x + dx - 9, y - h + dy - 12, 18, 5, 2.5, '#4d6b78');
  }
}
/** Biển ghi tên hồ, rộng vừa tên: chữ "Hồ" ở trên, tên riêng ở dưới. */
export function lakeSign(g: G, x: number, y: number, name: string): void {
  const [top, ...rest] = name.toUpperCase().split(' ');
  const own = rest.join(' ');
  g.textAlign = 'center';
  g.font = `800 14px ${FONT}`;
  const w = Math.max(44, g.measureText(own).width + 18);
  oval(g, x, y, w / 2 - 6, 3.5, INK);
  for (const dx of w > 60 ? [-w / 4, w / 4] : [0]) box(g, x + dx - 2.5, y - 32, 5, 32, 2, '#7c8ba3');
  box(g, x - w / 2, y - 72, w, 44, 8, '#e8503a');
  box(g, x - w / 2 + 3, y - 69, w - 6, 38, 6, '#ffffff');
  g.fillStyle = '#34405f';
  g.fillText(own, x, y - 38);
  g.font = `700 12px ${FONT}`;
  g.fillStyle = '#c8371f';
  g.fillText(top!, x, y - 55);
}
/** Lá nổi có khía. */
function pad(g: G, x: number, y: number, r: number, notch: number): void {
  g.fillStyle = 'rgba(20, 80, 110, 0.25)';
  g.beginPath();
  g.ellipse(x, y + 2, r, r * 0.42, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = vertical(g, y - r * 0.4, y + r * 0.4, [[0, '#8fd86a'], [1, '#3f9b52']]);
  g.beginPath();
  g.moveTo(x, y);
  g.ellipse(x, y, r, r * 0.42, 0, notch + 0.35, notch + Math.PI * 2 - 0.35);
  g.closePath();
  g.fill();
}
/** Hoa nhiều cánh xếp quanh gốc (x, y), `r` là chiều dài cánh. */
function petals(g: G, x: number, y: number, r: number, [outer, inner]: [string, string]): void {
  for (const [turns, size, color] of [[[-1.25, 1.25, -0.75, 0.75], 1, outer], [[-0.4, 0.4, 0], 0.95, inner]] as const)
    for (const a of turns) {
      const [cx, cy] = [x + Math.sin(a) * r * size * 0.5, y - Math.cos(a) * r * size * 0.5];
      oval(g, cx, cy, r * 0.27, r * size * 0.55, 'rgba(120, 40, 90, 0.35)', a);
      oval(g, cx, cy, r * 0.27 - 0.6, r * size * 0.55 - 0.6, color, a);
    }
  oval(g, x, y - r * 0.12, r * 0.24, r * 0.18, '#ffd34d');
}
/** Hoa súng nở sát mặt nước, giữa vài chiếc lá. */
export function waterLily(g: G, x: number, y: number): void {
  pad(g, x - 7, y + 1, 8, 2.6);
  pad(g, x + 7, y + 2, 7, 0.4);
  petals(g, x, y, 9, ['#c9b3ff', '#f1e9ff']);
}
/** Hoa sen vươn cao trên cuống, lá to. */
export function lotus(g: G, x: number, y: number): void {
  pad(g, x + 5, y + 1, 9, 5.4);
  line(g, '#3f9b52', 2, [x - 3, y], [x - 2, y - 10]);
  petals(g, x - 2, y - 9, 12, ['#ff8fb3', '#ffd3e0']);
}
export function sign(g: G, x: number, y: number, top: string, big: string): void {
  oval(g, x, y, 12, 3.5, INK);
  box(g, x - 2.5, y - 40, 5, 40, 2, '#7c8ba3');
  box(g, x - 21, y - 82, 42, 46, 8, '#e8503a');
  box(g, x - 18, y - 79, 36, 40, 6, '#ffffff');
  g.textAlign = 'center';
  g.fillStyle = '#34405f';
  g.font = `700 10px ${FONT}`;
  g.fillText(top, x, y - 67);
  g.font = `800 21px ${FONT}`;
  g.fillText(big, x, y - 46);
}
/** Nhà chờ xe buýt: mái cong, tấm quảng cáo sáng đèn, ghế và biển tên bến. */
export function busStop(g: G, x: number, y: number, s: number, name: string): void {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  oval(g, 0, 0, 122, 8, INK);
  for (const px of [-104, 98]) box(g, px, -122, 7, 122, 3, horizontal(g, px, px + 7, [[0, '#2f7f8d'], [0.5, '#6cc3cb'], [1, '#2f7f8d']]));
  box(g, -98, -112, 196, 82, 4, 'rgba(206, 242, 250, 0.5)');
  // tấm quảng cáo
  box(g, -88, -106, 118, 72, 6, '#ffffff');
  g.save();
  g.beginPath();
  g.roundRect(-84, -102, 110, 64, 4);
  g.clip();
  g.fillStyle = vertical(g, -102, -38, [[0, '#7fd6f7'], [0.6, '#d4f4ff'], [0.62, '#38b3dd'], [1, '#1f8fc4']]);
  g.fillRect(-84, -102, 110, 64);
  oval(g, 4, -90, 8, 8, '#ffe58a');
  shape(g, 'M-66 -62 C-52 -84 -20 -84 -6 -64 L10 -76 C14 -66 14 -58 10 -48 L-6 -60 C-20 -42 -52 -42 -66 -62 Z', '#ff9148');
  shape(g, 'M-58 -58 C-46 -48 -24 -48 -10 -60 C-24 -42 -48 -44 -58 -58 Z', '#ffd9a8');
  oval(g, -50, -65, 4, 4, '#ffffff');
  oval(g, -49, -65, 2, 2, '#26304f');
  for (const [bx, by, r] of [[-72, -66, 2.4], [-76, -74, 1.8]] as const) oval(g, bx, by, r, r, 'rgba(255,255,255,0.8)');
  g.restore();
  g.fillStyle = '#ffffff';
  g.font = `800 11.5px ${FONT}`;
  g.textAlign = 'center';
  g.fillStyle = '#1c6f9e';
  g.fillText('Câu cá thôi!', -42, -88);
  // bản đồ tuyến
  box(g, 42, -106, 46, 72, 5, '#ffffff');
  for (const [i, c] of ['#42b86b', '#ff9148', '#6a6fe0'].entries()) {
    line(g, c, 2.4, [50, -92 + i * 20], [80, -92 + i * 20]);
    for (const dx of [50, 65, 80]) oval(g, dx, -92 + i * 20, 3.2, 3.2, c), oval(g, dx, -92 + i * 20, 1.5, 1.5, '#ffffff');
  }
  // ghế
  for (const px of [-78, -12, 54]) {
    box(g, px, -26, 50, 8, 4, vertical(g, -26, -18, [[0, '#ffc64d'], [1, '#ee9a24']]));
    for (const dx of [8, 38]) line(g, '#4d6b78', 3, [px + dx, -18], [px + dx, -1]);
  }
  // mái
  shape(g, 'M-122 -118 C-60 -142 60 -142 122 -118 L122 -108 C60 -124 -60 -124 -122 -108 Z', vertical(g, -138, -108, [[0, '#5fd0cf'], [1, '#218b99']]));
  shape(g, 'M-104 -124 C-50 -137 40 -138 84 -130 C40 -134 -50 -132 -104 -124 Z', 'rgba(255,255,255,0.6)');
  box(g, -62, -156, 124, 25, 7, '#1f6fc4');
  box(g, -59, -153, 118, 19, 5, '#2f8be6');
  g.fillStyle = '#ffffff';
  g.font = `700 12.5px ${FONT}`;
  g.fillText(name, 9, -139);
  box(g, -53, -150, 14, 11, 2.5, '#ffffff');
  box(g, -51, -148, 10, 4, 1, '#2f8be6');
  for (const dx of [-50, -42]) oval(g, dx, -138.6, 1.8, 1.8, '#ffffff');
  g.restore();
}
/** Tiệm câu trên sàn gỗ nhô ra mặt nước. */
export function tackleShop(g: G): void {
  const x = 640;
  for (const px of [650, 700, 752, 806, 858]) box(g, px, 262, 11, 46, 4, horizontal(g, px, px + 11, [[0, '#6f4b3c'], [0.5, '#a87552'], [1, '#6f4b3c']]));
  box(g, x, 256, 248, 16, 4, vertical(g, 256, 272, [[0, '#f0bd80'], [1, '#b87a48']]));
  for (let i = 1; i < 14; i++) line(g, 'rgba(110, 66, 40, 0.4)', 1.2, [x + i * 17.8, 257], [x + i * 17.8, 270]);
  box(g, 664, 154, 200, 104, 5, horizontal(g, 664, 864, [[0, '#e9a865'], [0.75, '#dc9552'], [1, '#b97440']]));
  for (let i = 1; i < 8; i++) line(g, 'rgba(120, 70, 36, 0.3)', 1.2, [665, 154 + i * 13], [863, 154 + i * 13]);
  box(g, 678, 188, 46, 70, [5, 5, 0, 0], '#7d5138');
  box(g, 682, 192, 38, 66, 3, vertical(g, 192, 258, [[0, '#553a38'], [1, '#8d5f45']]));
  for (const [i, c] of ['#ff8c6b', '#ffd94d', '#6fd3c6'].entries()) line(g, c, 2.4, [690 + i * 9, 254], [694 + i * 10, 200]);
  box(g, 736, 186, 116, 50, 5, '#7d5138');
  box(g, 740, 190, 108, 42, 3, vertical(g, 190, 232, [[0, '#bfeaf5'], [1, '#6fb9d0']]));
  shape(g, 'M762 211 C772 197 798 197 810 210 L824 201 C827 208 827 215 824 222 L810 213 C798 226 772 226 762 211 Z', '#5f7fb0');
  shape(g, 'M768 214 C778 223 798 223 808 214 C796 230 776 226 768 214 Z', '#dfe9f6');
  oval(g, 774, 209, 2.6, 2.6, '#ffffff');
  oval(g, 774.6, 209, 1.4, 1.4, '#26304f');
  shape(g, 'M742 230 L768 191 L778 191 L752 230 Z', 'rgba(255,255,255,0.35)');
  box(g, 732, 236, 124, 7, 3, '#ffd9a4');
  // mái tôn xanh
  shape(g, 'M654 132 L672 98 L858 98 L878 132 Z', vertical(g, 98, 132, [[0, '#6f9fd4'], [1, '#3f6fae']]));
  for (let i = 1; i < 12; i++) line(g, 'rgba(24, 52, 104, 0.35)', 1.4, [672 + i * 15.5, 99], [654 + i * 18.6, 131]);
  box(g, 646, 128, 240, 32, 7, vertical(g, 128, 160, [[0, '#ffc64d'], [1, '#f39a26']]));
  g.fillStyle = '#5a3218';
  g.font = `800 20px ${FONT}`;
  g.textAlign = 'center';
  g.fillText('TIỆM CÂU', 766, 151);
  for (const px of [640, 684, 730, 842, 880]) box(g, px, 236, 7, 24, 3, '#8f603f');
  line(g, '#8f603f', 4, [643, 240], [733, 240]);
  line(g, '#8f603f', 4, [845, 240], [884, 240]);
  // bậc thang xuống bãi cỏ
  for (let i = 0; i < 4; i++) box(g, 672 - i * 3, 270 + i * 9, 58 + i * 6, 10, 3, vertical(g, 270 + i * 9, 280 + i * 9, [[0, '#f0bd80'], [1, '#a86c40']]));
}
export function board(g: G, x: number, y: number): void {
  oval(g, x, y, 48, 6, INK);
  for (const dx of [-34, 28]) box(g, x + dx, y - 88, 8, 88, 3, horizontal(g, x + dx, x + dx + 8, [[0, '#b87a48'], [1, '#8f5a34']]));
  box(g, x - 48, y - 80, 96, 58, 8, '#a86c40');
  box(g, x - 44, y - 76, 88, 50, 6, vertical(g, y - 76, y - 26, [[0, '#fbd9a2'], [1, '#eab873']]));
  g.fillStyle = '#7a4522';
  g.textAlign = 'center';
  g.font = `800 14px ${FONT}`;
  g.fillText('NHIỆM VỤ', x, y - 56);
  for (const dx of [-26, 0, 26]) shape(g, starPath(x + dx, y - 40, 7), '#ff9b2e');
  bush(g, x - 34, y + 3, 9, 3);
  bush(g, x + 34, y + 3, 9, 4);
}
const starPath = (x: number, y: number, r: number) => 'M' + Array.from({ length: 10 }, (_, i) => `${x + Math.sin(i * 0.6283) * (i % 2 ? r * 0.45 : r)} ${y - Math.cos(i * 0.6283) * (i % 2 ? r * 0.45 : r)}`).join('L') + 'Z';
export function tree(g: G, x: number, y: number): void {
  oval(g, x, y, 46, 8, INK);
  shape(g, `M${x - 13} ${y} C${x - 7} ${y - 40} ${x - 12} ${y - 70} ${x - 24} ${y - 96} L${x - 4} ${y - 84} L${x + 20} ${y - 100} C${x + 9} ${y - 66} ${x + 8} ${y - 36} ${x + 15} ${y} Z`, horizontal(g, x - 20, x + 18, [[0, '#7d5a4a'], [0.5, '#ab7d62'], [1, '#6e4d40']]));
  for (const [dx, dy, r] of [[-30, -120, 38], [32, -124, 38], [0, -150, 46], [2, -108, 34]] as const) foliage(g, x + dx, y + dy, r, x + dx);
}
export function bench(g: G, x: number, y: number, w: number): void {
  oval(g, x + w / 2, y, w * 0.56, 5, INK);
  for (const dx of [7, w - 11]) line(g, '#4d6b78', 4, [x + dx, y - 1], [x + dx, y - 34]);
  for (const dy of [36, 27]) box(g, x, y - dy, w, 7, 3.5, vertical(g, y - dy, y - dy + 7, [[0, '#ffcf92'], [1, '#d4915a']]));
  box(g, x - 3, y - 16, w + 6, 8, 4, vertical(g, y - 16, y - 8, [[0, '#ffd9a4'], [1, '#cc8753']]));
}
/** Xe bán đồ ăn; `x` là mép trái, `y` là chân. */
export function foodCart(g: G, x: number, y: number): void {
  oval(g, x + 32, y, 48, 6, INK);
  for (const dx of [2, 60]) box(g, x + dx, y - 104, 4, 70, 2, '#c5ccd8');
  box(g, x - 8, y - 48, 80, 38, 8, vertical(g, y - 48, y - 10, [[0, '#ff9db4'], [1, '#ef6f90']]));
  box(g, x - 8, y - 34, 80, 6, 0, '#ffffff');
  box(g, x - 12, y - 54, 88, 9, 4, '#fff3df');
  box(g, x + 2, y - 78, 34, 24, 4, 'rgba(214, 243, 250, 0.7)');
  for (const [dx, c] of [[9, '#ffb469'], [19, '#ffd94d'], [29, '#ff8c6b']] as const) oval(g, x + dx, y - 58, 5, 4, c);
  for (const [dx, c] of [[44, '#8fdc7a'], [54, '#7fd0f5'], [64, '#ffd94d']] as const) (box(g, x + dx - 4, y - 68, 8, 14, [2, 2, 3, 3], c), line(g, '#ffffff', 1.4, [x + dx, y - 68], [x + dx + 3, y - 76]));
  for (const dx of [10, 54]) (oval(g, x + dx, y - 8, 9, 9, '#3d4766'), oval(g, x + dx, y - 8, 4, 4, '#dfe6f0'));
  for (let i = 0; i < 6; i++) {
    const c = i % 2 ? '#ffffff' : '#ff6f8f';
    shape(g, `M${x + 2 + i * 10} ${y - 120} L${x + 12 + i * 10} ${y - 120} L${x - 12 + (i + 1) * 14.6} ${y - 100} L${x - 12 + i * 14.6} ${y - 100} Z`, c);
    oval(g, x - 4.7 + i * 14.6, y - 100, 7.3, 5, c);
  }
}
/** Quầy cân cá. */
export function fishStall(g: G, x: number, y: number): void {
  oval(g, x + 44, y, 56, 6, INK);
  box(g, x, y - 38, 88, 38, 5, vertical(g, y - 38, y, [[0, '#4a90e0'], [1, '#2c69b6']]));
  box(g, x + 6, y - 28, 76, 18, 4, '#ffffff');
  g.fillStyle = '#2c69b6';
  g.font = `800 10.5px ${FONT}`;
  g.textAlign = 'center';
  g.fillText('THU MUA CÁ', x + 44, y - 15.2);
  box(g, x - 4, y - 46, 96, 10, 5, vertical(g, y - 46, y - 36, [[0, '#ffffff'], [1, '#c5d3e4']]));
  box(g, x + 4, y - 58, 44, 13, 3, '#d8f3fb');
  for (const [dx, c] of [[14, '#ff9148'], [26, '#8fb0d8'], [38, '#ffcf5e']] as const) (oval(g, x + dx, y - 58, 7, 3.6, c), shape(g, `M${x + dx + 5} ${y - 58} l6 -4 l0 8 Z`, c));
  box(g, x + 60, y - 54, 22, 9, 2, '#8b98ae');
  box(g, x + 58, y - 60, 26, 4, 2, '#c5d3e4');
  oval(g, x + 71, y - 50, 3, 3, '#ffffff');
}

export function pondWater(g: G, time: number, b: Rect, outline: Path2D): void {
  const { x0: px0, x1: px1, y0: py0, y1: py1 } = b;
  g.save();
  g.clip(outline);
  g.fillStyle = vertical(g, py0, py1, [[0, '#4db4de'], [0.5, '#83d3f0'], [1, '#a9e4f7']]);
  g.fillRect(px0, py0, px1 - px0, py1 - py0);
  box(g, px0, py0, px1 - px0, 12, 0, 'rgba(24, 96, 140, 0.35)');
  ripples(g, px0, px1, py0 + 10, py1, time, 56);
  for (let i = 0; i < 3; i++) {
    // bóng cá bơi
    const a = time * (0.22 + i * 0.05) + i * 2.1;
    const [x, y] = [(px0 + px1) / 2 + Math.cos(a) * (px1 - px0) * [0.32, 0.25, 0.18][i]!, py0 + (py1 - py0) * [0.24, 0.78, 0.36][i]! + Math.sin(a * 2) * 10];
    const d = -Math.sin(a) > 0 ? 1 : -1;
    g.globalAlpha = 0.3;
    oval(g, x, y, 15, 5, '#1c5f8d');
    shape(g, `M${x - d * 12} ${y} l${-d * 10} ${-5 + Math.sin(time * 8 + i) * 2} l0 10 Z`, '#1c5f8d');
    g.globalAlpha = 1;
  }
  g.restore();
}
/** Các viên đá chia đều quanh mép ao chữ nhật bo góc `pr`. */
export function pondEdge({ x0: px0, x1: px1, y0: py0, y1: py1 }: Rect, pr: number): [number, number][] {
  const [w, h] = [px1 - px0, py1 - py0];
  const arc = (Math.PI / 2) * pr;
  const sides: [number, (t: number) => [number, number]][] = [
    [w - 2 * pr, (t) => [px0 + pr + t, py0]],
    [arc, (t) => [px1 - pr + Math.sin(t / pr) * pr, py0 + pr - Math.cos(t / pr) * pr]],
    [h - 2 * pr, (t) => [px1, py0 + pr + t]],
    [arc, (t) => [px1 - pr + Math.cos(t / pr) * pr, py1 - pr + Math.sin(t / pr) * pr]],
    [w - 2 * pr, (t) => [px1 - pr - t, py1]],
    [arc, (t) => [px0 + pr - Math.sin(t / pr) * pr, py1 - pr + Math.cos(t / pr) * pr]],
    [h - 2 * pr, (t) => [px0, py1 - pr - t]],
    [arc, (t) => [px0 + pr - Math.cos(t / pr) * pr, py0 + pr - Math.sin(t / pr) * pr]],
  ];
  const at = (d: number): [number, number] => {
    for (const [len, point] of sides) {
      if (d < len) return point(d);
      d -= len;
    }
    return [px0 + pr, py0];
  };
  const per = 2 * (w + h - 4 * pr) + 2 * Math.PI * pr;
  return Array.from({ length: Math.ceil(per / 21) }, (_, i) => at(i * 21));
}
export function stones(g: G, all: [number, number][]): void {
  all.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => {
    const r = 11 + rand(i, 2) * 3;
    oval(g, x, y + 3, r + 1, r * 0.72, 'rgba(48, 86, 74, 0.55)');
    oval(g, x, y, r, r * 0.72, vertical(g, y - r * 0.7, y + r * 0.7, [[0, '#f1f5f6'], [0.5, '#c6d0d6'], [1, '#93a2ad']]));
    if (i % 6 === 0) oval(g, x + 3, y + 2, 5, 2.6, '#8fd05c');
  });
}
export function drawBridge(g: G, { x0, x1, y0, y1 }: Rect): void {
  for (let x = x0 + 50; x < x1 - 20; x += 86) box(g, x, y1 - 6, 11, 30, 4, horizontal(g, x, x + 11, [[0, '#6f7f96'], [0.5, '#a9b8cc'], [1, '#6f7f96']]));
  box(g, x0 + 18, y1 + 8, x1 - x0 - 36, 10, 5, 'rgba(24, 96, 140, 0.35)');
  box(g, x0, y0, x1 - x0, y1 - y0 + 3, 5, '#a8683c');
  for (let x = x0 + 2; x < x1 - 2; x += 15) box(g, x, y0 + 1, 13.6, y1 - y0 - 7, 2, vertical(g, y0, y1, [[0, ['#ffd49a', '#f7c688', '#fbcd92'][Math.floor(rand(x) * 3)]!], [1, '#dfa163']]));
  for (let x = x0 + 8; x <= x1; x += 74) box(g, x - 3, y0 - 28, 7, 36, 3, '#ffffff');
  line(g, '#ffffff', 5, [x0 + 6, y0 - 25], [x1 - 6, y0 - 25]);
  line(g, '#c9d6e6', 2, [x0 + 6, y0 - 22.4], [x1 - 6, y0 - 22.4]);
  line(g, 'rgba(255,255,255,0.8)', 2.4, [x0 + 6, y0 - 11], [x1 - 6, y0 - 11]);
}
export function cut(g: G, outline: Path2D): void {
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.fill(outline);
  g.restore();
}
/** Quầy đồ câu nhỏ; `x` là mép trái, `y` là chân. */
export function rodHut(g: G, x: number, y: number): void {
  g.save();
  g.translate(x - 870, y - 234);
  oval(g, 906, 236, 50, 6, INK);
  box(g, 870, 174, 74, 60, 4, vertical(g, 174, 234, [[0, '#7fd3c8'], [1, '#3fa79c']]));
  box(g, 880, 186, 54, 26, 4, '#3a5a68');
  for (const [i, c] of ['#ff8c6b', '#ffd94d', '#ffffff', '#ff8fae'].entries()) line(g, c, 2.2, [888 + i * 11, 210], [893 + i * 11, 188]);
  box(g, 876, 210, 62, 7, 3, '#fff3df');
  shape(g, 'M858 178 L874 146 L940 146 L954 178 Z', vertical(g, 146, 178, [[0, '#ffc64d'], [1, '#f39a26']]));
  for (let i = 0; i < 6; i++) oval(g, 866 + i * 16, 178, 8, 6, i % 2 ? '#ffffff' : '#f39a26');
  g.restore();
}

/** Đài phun nước: vòng sóng và tia nước rơi quanh (x, y). */
export function fountain(g: G, x: number, y: number, time: number): void {
  for (let i = 0; i < 3; i++) {
    const k = (time * 0.5 + i / 3) % 1;
    g.strokeStyle = `rgba(255, 255, 255, ${(0.55 * (1 - k)).toFixed(3)})`;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(x, y, 18 + k * 56, 6 + k * 19, 0, 0, 7);
    g.stroke();
  }
  for (let i = 0; i < 54; i++) {
    const k = (time * 0.85 + rand(i)) % 1;
    const dir = rand(i, 1) * 6.283;
    const reach = 12 + rand(i, 2) * 20;
    oval(g, x + Math.cos(dir) * reach * k, y + Math.sin(dir) * reach * 0.35 * k - 200 * k * (1 - k), 2.4 - k, 3 - k, 'rgba(255, 255, 255, 0.85)');
  }
}
