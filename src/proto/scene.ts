// Hai cảnh mẫu 960x480: khu phố có bến xe buýt và hồ câu cá.
import { SCENES } from '../core/data/scenes.ts';
import { CAPE_LAND, ROUND_LAKE } from './maps.ts';
import { box, type G, glow, horizontal, line, oval, rand, shape, vertical } from './brush.ts';

export const W = 960;
export const H = 480;
/** Độ đậm của ráng chiều và của đêm, từ 0 tới 1. */
export interface Sky {
  dusk: number;
  night: number;
}
const ramp = (h: number, a: number, b: number) => Math.min(1, Math.max(0, (h - a) / (b - a)));
/** Trời theo giờ trong ngày: rạng đông 5–7 giờ, hoàng hôn 16 rưỡi–19 giờ, chuyển dần chứ không đổi đột ngột. */
export const skyAt = (hour: number): Sky => ({
  night: Math.max(1 - ramp(hour, 4.75, 5.75), ramp(hour, 18.25, 19.25)),
  dusk: Math.max(Math.min(ramp(hour, 4.75, 5.75), 1 - ramp(hour, 5.75, 7)), Math.min(ramp(hour, 16.5, 17.5), 1 - ramp(hour, 18.25, 19.25))),
});
type Draw = (g: G) => void;
interface Light { x: number; y: number; r: number; color: string; a: number }
export interface SceneDef {
  /** Đường chân trời, nơi thành phố gặp mặt nước. */
  shore: number;
  far: Draw;
  water: (g: G, far: HTMLCanvasElement, time: number, px: number) => void;
  ground: Draw;
  props: { y: number; draw: Draw }[];
  lights: Light[];
  /** Mũi tên chỉ chỗ vào. */
  arrows: { x: number; y: number; text: string }[];
}
const INK = 'rgba(38, 44, 84, 0.18)';
const FONT = "'Segoe UI', 'Noto Sans', 'DejaVu Sans', sans-serif";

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
const far = (shore: number): Draw => (g) => {
  const k = shore / 190;
  g.fillStyle = vertical(g, 0, shore, [[0, '#4db5f5'], [0.6, '#a6dffb'], [1, '#e6f8ff']]);
  g.fillRect(0, 0, W, shore);
  glow(g, 700, shore * 0.55, 190 * k, '#fffbe0', 0.8);
  for (const [x, y, s] of [[150, 0.3, 1.1], [420, 0.42, 0.8], [640, 0.2, 0.7], [880, 0.36, 1]] as const) cloud(g, x, shore * y, s * Math.min(1, k + 0.15));
  for (let i = 0; i < 34; i++) box(g, i * 30 - 12, shore - (40 + rand(i, 1) * 60) * k, 20 + rand(i) * 14, 110 * k, [3, 3, 0, 0], '#cfe6f4');
  TOWERS.forEach(([x, w, h0, top], i) => {
    const h = h0 * k * 0.86;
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
function ripples(g: G, x0: number, x1: number, y0: number, y1: number, time: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const k = rand(i, 1);
    const [y, w] = [y0 + 5 + k * (y1 - y0 - 10), x1 - x0];
    const x = x0 + ((rand(i, 2) * (w + 80) + time * (3 + k * 7)) % (w + 80)) - 40;
    const a = 0.5 + 0.5 * Math.sin(time * (1 + rand(i, 3)) + i);
    const len = 8 + rand(i, 4) * 24;
    line(g, `rgba(240, 253, 255, ${(a * 0.65).toFixed(3)})`, 1.6, [x, y], [x + len / 2, y - 1.4], [x + len, y]);
  }
}
const reflect = (g: G, img: HTMLCanvasElement, shore: number, bottom: number, time: number, px: number) => {
  for (let y = 0; y < bottom - shore; y += 2) {
    const k = y / (bottom - shore);
    const wave = Math.sin((y * 0.34) / (0.4 + k) + time * 1.7) * (0.6 + k * 4);
    g.drawImage(img, 0, Math.max(0, shore - 3 - y * 1.3) * px, W * px, 2 * px, wave - 5, shore + y, W + 10, 2.6);
  }
  g.fillStyle = vertical(g, shore, bottom, [[0, 'rgba(150, 218, 240, 0.5)'], [0.5, 'rgba(96, 198, 236, 0.78)'], [1, 'rgba(62, 176, 226, 0.94)']]);
  g.fillRect(0, shore, W, bottom - shore);
};

// ---- Mặt đất ----
function lawn(g: G, y0: number, y1: number): void {
  g.fillStyle = vertical(g, y0, y1, [[0, '#9fe054'], [1, '#76c945']]);
  g.fillRect(0, y0, W, y1 - y0);
}
function tufts(g: G, x0: number, y0: number, x1: number, y1: number, n: number, seed: number): void {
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
function paving(g: G, x: number, y: number, w: number, h: number, seed: number): void {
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
const curb = (g: G, x: number, y: number, w: number, h: number) => box(g, x, y, w, h, 2, w > h ? vertical(g, y, y + h, [[0, '#f7f9fb'], [1, '#aab3c0']]) : horizontal(g, x, x + w, [[0, '#f7f9fb'], [1, '#aab3c0']]));

// ---- Vật thể ----
function bush(g: G, x: number, y: number, r: number, i: number): void {
  oval(g, x, y, r * 1.1, 5, INK);
  oval(g, x, y - r * 0.8, r, r * 0.92, vertical(g, y - r * 1.8, y, [[0, '#b5ea62'], [0.5, '#5fbf49'], [1, '#2f9455']]));
  for (let n = 0; n < 16; n++) oval(g, x + (rand(i, n) - 0.5) * r * 1.5, y - r * 0.8 + (rand(i, n + 20) - 0.5) * r * 1.3, 3.4, 1.7, n % 2 ? 'rgba(222, 250, 160, 0.6)' : 'rgba(28, 116, 66, 0.3)', rand(i, n + 40) * 3);
}
/** Đèn đường ba bóng. */
function lamp(g: G, x: number, y: number, h = 128): void {
  oval(g, x, y, 17, 4.5, INK);
  box(g, x - 10, y - 12, 20, 13, [5, 5, 2, 2], '#4d6b78');
  box(g, x - 3, y - h, 6, h - 8, 3, horizontal(g, x - 3, x + 3, [[0, '#4d6b78'], [0.5, '#8fb0ba'], [1, '#4d6b78']]));
  line(g, '#4d6b78', 3.4, [x - 18, y - h + 12], [x - 14, y - h + 20], [x, y - h + 22], [x + 14, y - h + 20], [x + 18, y - h + 12]);
  for (const [dx, dy] of [[-18, 0], [18, 0], [0, -14]] as const) {
    box(g, x + dx - 7, y - h + dy - 8, 14, 20, [4, 4, 6, 6], vertical(g, y - h + dy - 8, y - h + dy + 12, [[0, '#ffffff'], [1, '#ffe7a8']]));
    box(g, x + dx - 9, y - h + dy - 12, 18, 5, 2.5, '#4d6b78');
  }
}
function sign(g: G, x: number, y: number, top: string, big: string): void {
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
function busStop(g: G, x: number, y: number, s: number, name: string): void {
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
export function drawBus(g: G, x: number, y: number, moved: number): void {
  g.save();
  g.translate(x, y + Math.sin(moved * 0.09) * 0.7);
  oval(g, 0, 0, 158, 8, 'rgba(38, 44, 84, 0.28)');
  box(g, -150, -122, 300, 112, [20, 28, 10, 10], vertical(g, -122, -10, [[0, '#ffd75e'], [0.55, '#ffbd2e'], [1, '#f09a1c']]));
  box(g, -150, -46, 300, 13, 0, '#ffffff');
  box(g, -150, -42, 300, 5, 0, '#22a29a');
  for (let i = 0; i < 4; i++) {
    box(g, -138 + i * 50, -106, 44, 46, 7, vertical(g, -106, -60, [[0, '#5c7fa6'], [1, '#b7e4f2']]));
    shape(g, `M${-130 + i * 50} -62 L${-112 + i * 50} -104 L${-104 + i * 50} -104 L${-122 + i * 50} -62 Z`, 'rgba(255,255,255,0.35)');
  }
  box(g, 64, -108, 40, 94, 6, '#3d5575');
  for (const dx of [67, 85]) box(g, dx, -105, 16, 88, 4, vertical(g, -105, -17, [[0, '#6f94b8'], [1, '#c7ecf6']]));
  box(g, 110, -106, 42, 52, [6, 22, 6, 6], vertical(g, -106, -54, [[0, '#5c7fa6'], [1, '#c7ecf6']]));
  box(g, -60, -119, 116, 11, 4, '#26304f');
  g.fillStyle = '#ffd75e';
  g.font = `700 9px ${FONT}`;
  g.textAlign = 'center';
  g.fillText('TUYẾN HỒ CÂU', -2, -110.4);
  box(g, 143, -32, 9, 13, 4, '#fff6cf');
  box(g, -152, -34, 6, 14, 3, '#ff5a4a');
  for (const wx of [-92, 126 - 92 + 4]) {
    oval(g, wx, -11, 21, 20, '#b9761a');
    oval(g, wx, -10, 17, 17, '#2c3550');
    oval(g, wx, -10, 8.5, 8.5, '#cfd8e6');
    g.save();
    g.translate(wx, -10);
    g.rotate(moved / 17);
    for (let k = 0; k < 5; k++) (g.rotate(1.2566), oval(g, 5, 0, 1.5, 1.5, '#6d7b95'));
    g.restore();
  }
  g.restore();
}
/** Tiệm câu trên sàn gỗ nhô ra mặt nước. */
function tackleShop(g: G): void {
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
function board(g: G, x: number, y: number): void {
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
function tree(g: G, x: number, y: number): void {
  oval(g, x, y, 46, 8, INK);
  shape(g, `M${x - 13} ${y} C${x - 7} ${y - 40} ${x - 12} ${y - 70} ${x - 24} ${y - 96} L${x - 4} ${y - 84} L${x + 20} ${y - 100} C${x + 9} ${y - 66} ${x + 8} ${y - 36} ${x + 15} ${y} Z`, horizontal(g, x - 20, x + 18, [[0, '#7d5a4a'], [0.5, '#ab7d62'], [1, '#6e4d40']]));
  for (const [dx, dy, r] of [[-30, -120, 38], [32, -124, 38], [0, -150, 46], [2, -108, 34]] as const) foliage(g, x + dx, y + dy, r, x + dx);
}
function bench(g: G, x: number, y: number, w: number): void {
  oval(g, x + w / 2, y, w * 0.56, 5, INK);
  for (const dx of [7, w - 11]) line(g, '#4d6b78', 4, [x + dx, y - 1], [x + dx, y - 34]);
  for (const dy of [36, 27]) box(g, x, y - dy, w, 7, 3.5, vertical(g, y - dy, y - dy + 7, [[0, '#ffcf92'], [1, '#d4915a']]));
  box(g, x - 3, y - 16, w + 6, 8, 4, vertical(g, y - 16, y - 8, [[0, '#ffd9a4'], [1, '#cc8753']]));
}
/** Xe bán đồ ăn, mép trái và chân theo sơ đồ core. */
function foodCart(g: G, x: number, y: number): void {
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
function fishStall(g: G, x: number, y: number): void {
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

// ---- Khu phố ----
const TOWN_SHORE = 176;
export const TOWN_SCENE: SceneDef = {
  shore: TOWN_SHORE,
  far: far(TOWN_SHORE),
  water(g, img, time, px) {
    reflect(g, img, TOWN_SHORE, 310, time, px);
    ripples(g, 0, W, TOWN_SHORE, 300, time, 60);
  },
  ground(g) {
    // bãi cỏ sát nước, có lối đá nhô ra hồ ở giữa
    const edge = 'M0 288 C60 280 130 292 220 284 C300 278 350 284 366 262 L372 236 C374 222 386 216 402 216 L548 216 C566 216 576 224 578 238 L584 262 C594 286 660 288 740 294 C830 298 900 286 960 292 L960 346 L0 346 Z';
    g.save();
    g.translate(0, 7);
    shape(g, edge, '#3f9a86');
    g.restore();
    shape(g, edge, vertical(g, 216, 346, [[0, '#a8e65c'], [1, '#76c945']]));
    g.strokeStyle = 'rgba(232, 255, 190, 0.8)';
    g.lineWidth = 2.4;
    g.stroke(new Path2D(edge.replace(' L960 346 L0 346 Z', '')));
    tufts(g, 6, 300, 400, 334, 34, 11);
    tufts(g, 570, 306, 954, 334, 30, 17);
    tufts(g, 392, 224, 560, 232, 12, 23);
    paving(g, 412, 238, 124, 104, 5);
    curb(g, 407, 236, 6, 104);
    curb(g, 535, 236, 6, 104);
    paving(g, 0, 344, W, 92, 8);
    curb(g, 0, 338, 408, 7);
    curb(g, 540, 338, 420, 7);
    // lòng đường
    box(g, 0, 430, W, 9, 0, vertical(g, 430, 439, [[0, '#f7f9fb'], [1, '#98a2b2']]));
    g.fillStyle = vertical(g, 439, H, [[0, '#66708a'], [1, '#535c76']]);
    g.fillRect(0, 439, W, H - 439);
    for (let x = 14; x < W; x += 92) box(g, x, 457, 50, 5, 2, 'rgba(255,255,255,0.75)');
    tackleShop(g);
    for (const [x, y, r] of [[388, 262, 21], [562, 262, 21], [388, 310, 17], [562, 310, 17], [24, 330, 22], [934, 334, 24]] as const) bush(g, x, y, r, x);
    sign(g, 372, 372, 'KHU', '1');
  },
  props: [
    { y: 398, draw: (g) => busStop(g, 212, 398, 0.98, 'Bến Công Viên') },
    { y: 426, draw: (g) => (lamp(g, 40, 426), lamp(g, 906, 426)) },
    { y: 420, draw: (g) => board(g, 774, 420) },
  ],
  lights: [
    ...[40, 906].flatMap((x) => [{ x, y: 296, r: 100, color: '#ffcf7a', a: 0.7 }, { x, y: 424, r: 90, color: '#e79a45', a: 0.35 }]),
    { x: 184, y: 330, r: 110, color: '#9fdcff', a: 0.5 },
    { x: 700, y: 226, r: 70, color: '#ffb45e', a: 0.7 },
    { x: 796, y: 212, r: 90, color: '#9fdcff', a: 0.45 },
  ],
  arrows: [{ x: 212, y: 222, text: 'Đi hồ câu' }, { x: 700, y: 176, text: 'Vào tiệm' }],
};

// ---- Hồ câu: mọi vị trí nhân đôi từ scenes.ts ----
const LAKE_SHORE = 92;
const { lake } = SCENES.lake_eco;
const pond = lake!.pond;
const [px0, py0, px1, py1, pr] = [pond.x0 * 2, pond.y0 * 2, pond.x1 * 2, pond.y1 * 2, pond.r * 2];
const bridge = lake!.bridge!;
// trang mẫu đóng băng: chỗ quầy ghi thẳng, không theo sơ đồ game
const PLACES = { cart: { x: 440, y: 169 }, stall: { x: 436, y: 235 } };
const place = (id: keyof typeof PLACES) => PLACES[id];

const box0 = { x0: px0, x1: px1, y0: py0, y1: py1 };
/** Mặt ao trong khung `b`, cắt theo đường viền `outline`. */
function pondWater(g: G, time: number, b: typeof box0, outline: Path2D): void {
  const [px0, px1, py0, py1] = [b.x0, b.x1, b.y0, b.y1];
  g.save();
  g.clip(outline);
  g.fillStyle = vertical(g, py0, py1, [[0, '#4db4de'], [0.5, '#83d3f0'], [1, '#a9e4f7']]);
  g.fillRect(px0, py0, px1 - px0, py1 - py0);
  box(g, px0, py0, px1 - px0, 12, 0, 'rgba(24, 96, 140, 0.35)');
  ripples(g, px0, px1, py0 + 10, py1, time, 56);
  for (let i = 0; i < 3; i++) {
    // bóng cá bơi
    const a = time * (0.22 + i * 0.05) + i * 2.1;
    const [x, y] = [480 + Math.cos(a) * (180 - i * 40), py0 + (py1 - py0) * [0.24, 0.78, 0.36][i]! + Math.sin(a * 2) * 10];
    const d = -Math.sin(a) > 0 ? 1 : -1;
    g.globalAlpha = 0.3;
    oval(g, x, y, 15, 5, '#1c5f8d');
    shape(g, `M${x - d * 12} ${y} l${-d * 10} ${-5 + Math.sin(time * 8 + i) * 2} l0 10 Z`, '#1c5f8d');
    g.globalAlpha = 1;
  }
  g.restore();
}
function pondEdge(): [number, number][] {
  const [w, h] = [px1 - px0, py1 - py0];
  const per = 2 * (w + h - 4 * pr) + 2 * Math.PI * pr;
  const all: [number, number][] = [];
  for (let d = 0; d < per; d += 21) all.push(onEdge(d, w, h));
  return all;
}
function stones(g: G, all: [number, number][]): void {
  all.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => {
    const r = 11 + rand(i, 2) * 3;
    oval(g, x, y + 3, r + 1, r * 0.72, 'rgba(48, 86, 74, 0.55)');
    oval(g, x, y, r, r * 0.72, vertical(g, y - r * 0.7, y + r * 0.7, [[0, '#f1f5f6'], [0.5, '#c6d0d6'], [1, '#93a2ad']]));
    if (i % 6 === 0) oval(g, x + 3, y + 2, 5, 2.6, '#8fd05c');
  });
}
function onEdge(d: number, w: number, h: number): [number, number] {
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
  for (const [len, at] of sides) {
    if (d < len) return at(d);
    d -= len;
  }
  return [px0 + pr, py0];
}
function drawBridge(g: G): void {
  const [x0, x1, y0, y1] = [bridge.x0 * 2, bridge.x1 * 2, bridge.y0 * 2, bridge.y1 * 2];
  for (let x = x0 + 50; x < x1 - 20; x += 86) box(g, x, y1 - 6, 11, 30, 4, horizontal(g, x, x + 11, [[0, '#6f7f96'], [0.5, '#a9b8cc'], [1, '#6f7f96']]));
  box(g, x0 + 18, y1 + 8, x1 - x0 - 36, 10, 5, 'rgba(24, 96, 140, 0.35)');
  box(g, x0, y0, x1 - x0, y1 - y0 + 3, 5, '#a8683c');
  for (let x = x0 + 2; x < x1 - 2; x += 15) box(g, x, y0 + 1, 13.6, y1 - y0 - 7, 2, vertical(g, y0, y1, [[0, ['#ffd49a', '#f7c688', '#fbcd92'][Math.floor(rand(x) * 3)]!], [1, '#dfa163']]));
  for (let x = x0 + 8; x <= x1; x += 74) box(g, x - 3, y0 - 28, 7, 36, 3, '#ffffff');
  line(g, '#ffffff', 5, [x0 + 6, y0 - 25], [x1 - 6, y0 - 25]);
  line(g, '#c9d6e6', 2, [x0 + 6, y0 - 22.4], [x1 - 6, y0 - 22.4]);
  line(g, 'rgba(255,255,255,0.8)', 2.4, [x0 + 6, y0 - 11], [x1 - 6, y0 - 11]);
}
const rounded = (): Path2D => {
  const p = new Path2D();
  p.roundRect(px0, py0, px1 - px0, py1 - py0, pr);
  return p;
};
const farWater: SceneDef['water'] = (g, img, time, px) => {
  reflect(g, img, LAKE_SHORE, 136, time, px);
  ripples(g, 0, W, LAKE_SHORE, 130, time, 22);
};
function cut(g: G, outline: Path2D): void {
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.fill(outline);
  g.restore();
}
/** Quầy đồ câu nhỏ; `x` là mép trái, `y` là chân. */
function rodHut(g: G, x: number, y: number): void {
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
const lampLight = (x: number, y: number): Light[] => [{ x, y: y - 124, r: 100, color: '#ffcf7a', a: 0.7 }, { x, y, r: 80, color: '#e79a45', a: 0.35 }];
const warm = (x: number, y: number, r = 70): Light => ({ x, y, r, color: '#ffb45e', a: 0.5 });
const busLight: Light = { x: 46, y: 392, r: 70, color: '#9fdcff', a: 0.45 };
const cart = { x: place('cart').x * 2, y: place('cart').y * 2 };
const stall = { x: place('stall').x * 2, y: place('stall').y * 2 };
const backArrow = [{ x: 50, y: 344, text: 'Về phố' }];

export const BRIDGE_SCENE: SceneDef = {
  shore: LAKE_SHORE,
  far: far(LAKE_SHORE),
  water(g, img, time, px) {
    farWater(g, img, time, px);
    pondWater(g, time, box0, rounded());
  },
  ground(g) {
    lawn(g, 128, H);
    line(g, 'rgba(240, 255, 200, 0.9)', 2.4, [0, 129], [W, 129]);
    tufts(g, 190, 138, 770, 152, 26, 41);
    tufts(g, 4, 300, 84, 344, 9, 47);
    tufts(g, 884, 250, 956, 400, 14, 53);
    tufts(g, 184, 402, 776, 412, 18, 59);
    paving(g, 0, 418, W, 62, 63);
    curb(g, 0, 412, W, 7);
    for (const x of [100, 790]) {
      paving(g, x, 134, 72, 284, x);
      curb(g, x - 6, 134, 6, 280);
      curb(g, x + 72, 134, 6, 280);
    }
    cut(g, rounded());
    stones(g, pondEdge());
    drawBridge(g);
    tree(g, 48, 264);
    bench(g, 16, 314, 64);
    for (const [x, y, r] of [[212, 156, 16], [748, 156, 16], [930, 420, 20], [922, 272, 17]] as const) bush(g, x, y, r, x);
    sign(g, 206, 446, 'HỒ', '1');
    rodHut(g, 870, 234);
  },
  props: [
    { y: cart.y, draw: (g) => foodCart(g, cart.x, cart.y) },
    { y: stall.y, draw: (g) => fishStall(g, stall.x, stall.y) },
    { y: 432, draw: (g) => busStop(g, 50, 432, 0.5, 'Bến Hồ') },
    { y: 440, draw: (g) => lamp(g, 896, 440, 120) },
  ],
  lights: [...lampLight(896, 440), warm(388, 392, 90), warm(906, 196), busLight, ...Array.from({ length: 9 }, (_, i) => ({ x: 176 + i * 74, y: 236, r: 30, color: '#ffc766', a: 0.55 }))],
  arrows: backArrow,
};

// ---- Hồ 2: mũi đất nhô ra hồ lớn ----
export const CAPE_SCENE: SceneDef = {
  shore: 150,
  far: far(150),
  water(g, img, time, px) {
    reflect(g, img, 150, 420, time, px);
    ripples(g, 0, W, 156, 400, time, 96);
  },
  ground(g) {
    const [l, r, t] = [CAPE_LAND.left * 2 - 24, CAPE_LAND.right * 2 + 24, CAPE_LAND.top * 2 - 18];
    const edge = `M0 392 C80 384 200 396 ${l - 60} 388 C${l - 22} 384 ${l - 14} 366 ${l - 8} 330 C${l - 14} 290 ${l + 2} 250 ${l + 4} ${t + 30} C${l + 6} ${t + 6} ${l + 22} ${t} ${l + 44} ${t} C${l + 90} ${t - 7} ${r - 90} ${t + 6} ${r - 44} ${t} C${r - 20} ${t} ${r - 6} ${t + 8} ${r - 4} ${t + 30} C${r - 2} 250 ${r + 14} 290 ${r + 8} 330 C${r + 14} 366 ${r + 22} 384 ${r + 60} 388 C760 396 880 384 960 392`;
    const land = `${edge} L960 480 L0 480 Z`;
    g.save();
    g.translate(0, 9);
    shape(g, land, '#3b8f92');
    g.restore();
    shape(g, land, vertical(g, t, 420, [[0, '#a8e65c'], [1, '#76c945']]));
    g.strokeStyle = 'rgba(236, 255, 200, 0.85)';
    g.lineWidth = 2.6;
    g.stroke(new Path2D(edge));
    paving(g, 424, t + 26, 112, 400 - t, 71);
    curb(g, 418, t + 24, 6, 382 - t);
    curb(g, 536, t + 24, 6, 382 - t);
    paving(g, 0, 414, W, 66, 73);
    curb(g, 0, 408, W, 7);
    tufts(g, l + 18, t + 14, r - 18, t + 20, 14, 79);
    tufts(g, l + 10, t + 40, 408, 392, 30, 83);
    tufts(g, 552, t + 40, r - 10, 392, 30, 89);
    tufts(g, 210, 398, 330, 404, 8, 97);
    tufts(g, 650, 398, 820, 404, 10, 101);
    // đá kè hai bên mũi đất
    const rocks: [number, number][] = [];
    for (let y = t + 26; y < 384; y += 25) rocks.push([l + 2 - (y - t) * 0.05, y], [r - 2 + (y - t) * 0.05, y]);
    stones(g, rocks);
    tree(g, 120, 402);
    bench(g, 152, 404, 62);
    rodHut(g, 856, 404);
    bush(g, 318, 404, 17, 5);
    bush(g, 642, 404, 17, 6);
    sign(g, 404, 452, 'HỒ', '2');
  },
  props: [
    { y: 462, draw: (g) => foodCart(g, 214, 462) },
    { y: 462, draw: (g) => fishStall(g, 594, 462) },
    { y: 432, draw: (g) => busStop(g, 50, 432, 0.5, 'Bến Hồ') },
    { y: 470, draw: (g) => lamp(g, 936, 470, 120) },
  ],
  lights: [...lampLight(936, 470), warm(246, 400, 90), warm(892, 366), busLight],
  arrows: backArrow,
};

// ---- Hồ 3: hồ tròn ----
const R = { x: ROUND_LAKE.x * 2, y: ROUND_LAKE.y * 2, rx: ROUND_LAKE.rx * 2, ry: ROUND_LAKE.ry * 2 };
const disc = (k: number): Path2D => {
  const p = new Path2D();
  p.ellipse(R.x, R.y, R.rx + k, R.ry + k * 0.75, 0, 0, Math.PI * 2);
  return p;
};
export const ROUND_SCENE: SceneDef = {
  shore: LAKE_SHORE,
  far: far(LAKE_SHORE),
  water(g, img, time, px) {
    farWater(g, img, time, px);
    pondWater(g, time, { x0: R.x - R.rx, x1: R.x + R.rx, y0: R.y - R.ry, y1: R.y + R.ry }, disc(0));
    // đài phun nước giữa hồ
    for (let i = 0; i < 3; i++) {
      const k = (time * 0.5 + i / 3) % 1;
      g.strokeStyle = `rgba(255, 255, 255, ${(0.55 * (1 - k)).toFixed(3)})`;
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(R.x, R.y, 18 + k * 56, 6 + k * 19, 0, 0, 7);
      g.stroke();
    }
    for (let i = 0; i < 54; i++) {
      const k = (time * 0.85 + rand(i)) % 1;
      const dir = rand(i, 1) * 6.283;
      const reach = 12 + rand(i, 2) * 20;
      oval(g, R.x + Math.cos(dir) * reach * k, R.y + Math.sin(dir) * reach * 0.35 * k - 200 * k * (1 - k), 2.4 - k, 3 - k, 'rgba(255, 255, 255, 0.85)');
    }
  },
  ground(g) {
    lawn(g, 128, H);
    line(g, 'rgba(240, 255, 200, 0.9)', 2.4, [0, 129], [W, 129]);
    tufts(g, 110, 136, 850, 150, 26, 107);
    tufts(g, 110, 350, 200, 400, 14, 109);
    tufts(g, 770, 330, 950, 400, 22, 113);
    paving(g, 0, 424, W, 56, 63);
    curb(g, 0, 418, W, 7);
    // vòng lát đá quanh hồ
    g.save();
    g.fillStyle = '#eef2f6';
    g.fill(disc(62));
    g.clip(disc(57));
    paving(g, R.x - R.rx - 72, R.y - R.ry - 60, (R.rx + 72) * 2, (R.ry + 60) * 2, 121);
    g.restore();
    cut(g, disc(0));
    const ring: [number, number][] = [];
    for (let i = 0; i < 62; i++) {
      // chia đều theo chiều dài cung, không theo góc
      let a = (i / 62) * Math.PI * 2;
      a -= 0.27 * Math.sin(2 * a);
      ring.push([R.x + Math.cos(a) * (R.rx + 1), R.y + Math.sin(a) * (R.ry + 1)]);
    }
    stones(g, ring);
    tree(g, 48, 264);
    bench(g, 16, 314, 64);
    rodHut(g, 870, 234);
    for (const [x, y, r] of [[930, 412, 20], [922, 276, 17], [140, 410, 15], [820, 412, 15]] as const) bush(g, x, y, r, x);
    sign(g, 306, 456, 'HỒ', '3');
  },
  props: [
    { y: cart.y, draw: (g) => foodCart(g, 134, 462) },
    { y: stall.y, draw: (g) => fishStall(g, 690, 462) },
    { y: 432, draw: (g) => busStop(g, 50, 432, 0.5, 'Bến Hồ') },
    { y: 446, draw: (g) => lamp(g, 932, 446, 120) },
  ],
  lights: [...lampLight(932, 446), warm(166, 396, 90), warm(906, 196), busLight, { x: R.x, y: R.y - 18, r: 110, color: '#7fd0ff', a: 0.5 }],
  arrows: backArrow,
};

// ---- Ánh sáng theo giờ ----
export function drawCityLights(g: G, def: SceneDef, fronts: HTMLCanvasElement[]): void {
  const k = (def.shore / 190) * 0.86;
  for (const [x, w, h, top] of TOWERS)
    windows(x, def.shore, w, h * k, top, (xx, y) => {
      if (rand(xx, y + 5) > 0.55 || y > def.shore - 24) return;
      g.fillStyle = rand(xx, y + 9) > 0.3 ? 'rgba(255, 205, 120, 0.85)' : 'rgba(150, 205, 255, 0.7)';
      g.fillRect(xx, y, 3, 3.4);
    });
  g.globalCompositeOperation = 'destination-out';
  for (const c of fronts) g.drawImage(c, 0, 0, W, H);
}
const TINT = { dusk: ['#ffc2ae', '#ffdcc4', '#ffd2c4'], night: ['#2c3a80', '#6a68b0', '#7378bb'] } as const;
export function drawSky(g: G, def: SceneDef, city: HTMLCanvasElement, { dusk, night }: Sky, time: number): void {
  if (!dusk && !night) return;
  g.save();
  for (const [name, k] of [['dusk', dusk], ['night', night]] as const) {
    if (!k) continue;
    const [a, b, c] = TINT[name];
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = k;
    g.fillStyle = vertical(g, 0, H, [[0, a], [0.45, b], [1, c]]);
    g.fillRect(0, 0, W, H);
  }
  if (dusk) {
    // ráng chiều phủ từ trời xuống mặt nước
    const s = def.shore / H;
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = dusk;
    g.fillStyle = vertical(g, 0, H, [[0, 'rgba(255, 118, 104, 0.62)'], [s * 0.9, 'rgba(255, 176, 104, 0.5)'], [s * 1.6, 'rgba(255, 170, 110, 0.24)'], [1, 'rgba(255, 140, 120, 0.12)']]);
    g.fillRect(0, 0, W, H);
  }
  if (night) {
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 46; i++) {
      g.globalAlpha = night * (0.45 + 0.4 * Math.sin(time * 1.5 + i * 2.4));
      oval(g, rand(i, 71) * W, rand(i, 72) * def.shore * 0.55, 1.1, 1.1, '#ffffff');
    }
    g.globalAlpha = night;
    glow(g, 560, def.shore * 0.24, 60, '#cfdcff', 0.55);
    oval(g, 560, def.shore * 0.24, 12, 12, '#fff8dc');
    oval(g, 556, def.shore * 0.24 - 3, 2.6, 2.2, 'rgba(214, 200, 160, 0.6)');
    oval(g, 564, def.shore * 0.24 + 4, 3.4, 2.8, 'rgba(214, 200, 160, 0.5)');
  }
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = Math.max(night, dusk * 0.4);
  for (const l of def.lights) glow(g, l.x, l.y, l.r, l.color, l.a);
  g.drawImage(city, 0, 0, W, H);
  g.restore();
}
export function drawArrow(g: G, x: number, y: number, text: string, time: number): void {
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
}
