// 16 thứ câu được (BR4): mỗi loài một dáng, một màu, quay mặt sang trái. Vẽ trên lưới 56x32.
import { box, clamp, type G, line, oval, shape, vertical } from './brush.ts';

export const FISH_W = 56;
export const FISH_H = 32;
const INK = '#10303d';

type Tail = 'fork' | 'fan' | 'round' | 'shark' | 'flow';
type Back = 'spiky' | 'long' | 'soft' | 'shark' | 'tall' | 'plates';
interface Body {
  /** Mũi, gốc đuôi, và nửa bề dày thân. */
  nose: number;
  end: number;
  fat: number;
  back: string;
  side: string;
  belly: string;
  fin: string;
  tail: Tail;
  dorsal: Back;
  /** Số cặp râu. */
  whiskers?: number;
  /** Mõm nhọn dài ra trước. */
  snout?: number;
  eye?: string;
  /** Hoa văn, chỉ hiện trong thân. */
  marks?: (g: G) => void;
  /** Hào quang sau lưng, cho cá VIP. */
  shine?: string;
}

const Y = 16;
function solid(g: G, d: string, fill: string | CanvasGradient, width = 1.6): void {
  g.strokeStyle = INK;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.stroke(new Path2D(d));
  shape(g, d, fill);
}

const TAILS: Record<Tail, (x: number) => string> = {
  fork: (x) => `M${x - 2} 14.5 L${x + 11} 6.5 C${x + 8} 12 ${x + 8} 20 ${x + 11} 25.5 L${x - 2} 17.5 Z`,
  fan: (x) => `M${x - 2} 14 C${x + 3} 10 ${x + 7} 7 ${x + 10} 8 C${x + 11} 13 ${x + 11} 19 ${x + 10} 24 C${x + 7} 25 ${x + 3} 22 ${x - 2} 18 Z`,
  round: (x) => `M${x - 2} 13.5 C${x + 4} 8 ${x + 10} 10 ${x + 10} 16 C${x + 10} 22 ${x + 4} 24 ${x - 2} 18.5 Z`,
  shark: (x) => `M${x - 2} 14.5 L${x + 10} 3.5 C${x + 7} 10 ${x + 6} 15 ${x + 7} 22.5 L${x - 2} 17.5 Z`,
  flow: (x) => `M${x - 2} 14 C${x + 4} 6 ${x + 9} 3 ${x + 13} 4 C${x + 9} 9 ${x + 11} 12 ${x + 13} 16 C${x + 11} 20 ${x + 9} 23 ${x + 13} 28 C${x + 9} 29 ${x + 4} 26 ${x - 2} 18 Z`,
};
/** Vây lưng; `t` là đỉnh lưng, `a` và `b` là hai đầu vây. */
const DORSALS: Record<Back, (a: number, b: number, t: number) => string> = {
  spiky: (a, b, t) => {
    const step = (b - a) / 5;
    return `M${a} ${t + 3} ${[0, 1, 2, 3, 4].map((i) => `L${a + step * (i + 0.4)} ${t - 5 + i * 0.7} L${a + step * (i + 1)} ${t - 0.6 + i * 0.4}`).join(' ')} L${b} ${t + 4} Z`;
  },
  long: (a, b, t) => `M${a} ${t + 3} C${a + 3} ${t - 5} ${b - 4} ${t - 4} ${b + 4} ${t + 1} L${b + 1} ${t + 5} Z`,
  soft: (a, b, t) => `M${a + 4} ${t + 3} C${a + 6} ${t - 6} ${b - 6} ${t - 5} ${b - 3} ${t + 3} Z`,
  shark: (a, b, t) => `M${a + 5} ${t + 3} L${(a + b) / 2 + 4} ${t - 7} C${(a + b) / 2 + 3} ${t - 2} ${b - 7} ${t} ${b - 5} ${t + 4} Z`,
  tall: (a, b, t) => `M${a + 3} ${t + 4} C${a + 8} ${t - 3} ${b - 5} ${t - 5.6} ${b + 2} ${t - 4.4} C${b - 2} ${t - 2} ${b - 2} ${t + 2} ${b - 3} ${t + 5} Z`,
  plates: (a, b, t) => [0, 1, 2, 3, 4, 5].map((i) => `M${a + ((b - a) / 6) * i} ${t + 3 + Math.abs(i - 2) * 0.5} l${(b - a) / 12} -4.4 l${(b - a) / 12} 4.4 Z`).join(' '),
};

function fish(s: Body): (g: G) => void {
  const { nose, end, fat, snout = 0 } = s;
  const wide = end - nose;
  const top = Y - fat;
  const body = `M${nose - snout} ${Y + 0.5} C${nose + wide * 0.14} ${top + fat * 0.1} ${nose + wide * 0.34} ${top - 0.6} ${nose + wide * 0.5} ${top} C${nose + wide * 0.76} ${top + fat * 0.3} ${end - 3} ${Y - 3} ${end} ${Y - 2.4} L${end} ${Y + 2.4} C${end - 3} ${Y + 3} ${nose + wide * 0.76} ${Y + fat * 0.75} ${nose + wide * 0.48} ${Y + fat} C${nose + wide * 0.28} ${Y + fat} ${nose + wide * 0.08} ${Y + fat * 0.72} ${nose - snout} ${Y + 0.5} Z`;
  const [a, b] = [nose + wide * 0.3, nose + wide * 0.82];
  return (g) => {
    if (s.shine) {
      const glow = g.createRadialGradient(28, Y, 4, 28, Y, 27);
      glow.addColorStop(0, s.shine);
      glow.addColorStop(1, `${s.shine}00`);
      g.fillStyle = glow;
      g.fillRect(0, 0, FISH_W, FISH_H);
    }
    solid(g, TAILS[s.tail](end), s.fin);
    solid(g, DORSALS[s.dorsal](a, b, top), s.fin);
    solid(g, `M${nose + wide * 0.56} ${Y + fat * 0.72} L${nose + wide * 0.74} ${Y + fat + 4} L${nose + wide * 0.76} ${Y + fat * 0.5} Z`, s.fin);
    solid(g, body, vertical(g, top, Y + fat, [[0, s.back], [0.45, s.side], [1, s.belly]]));
    g.save();
    g.clip(new Path2D(body));
    s.marks?.(g);
    // ánh nước dọc lưng
    line(g, 'rgba(255, 255, 255, 0.45)', 1.2, [nose + wide * 0.26, top + fat * 0.42], [nose + wide * 0.5, top + fat * 0.26], [nose + wide * 0.68, top + fat * 0.48]);
    g.restore();
    const cheek = nose + wide * 0.27;
    g.strokeStyle = 'rgba(16, 48, 61, 0.45)';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(cheek - 3, Y, clamp(fat * 0.62, 2.4, 6), -1, 1);
    g.stroke();
    solid(g, `M${cheek + 3} ${Y + fat * 0.2} C${cheek + 8} ${Y + fat * 0.1} ${cheek + 10} ${Y + fat * 0.6} ${cheek + 9} ${Y + fat * 0.85} C${cheek + 6} ${Y + fat * 0.8} ${cheek + 4} ${Y + fat * 0.6} ${cheek + 3} ${Y + fat * 0.2} Z`, s.fin, 1);
    for (let i = 0; i < (s.whiskers ?? 0); i++) line(g, INK, 0.9, [nose + 0.6, Y + 1.8 + i], [nose - 2.4 + i * 3, Y + 5 + i * 1.6], [nose - 1 + i * 4, Y + 8.4 + i]);
    const ex = nose + wide * 0.15;
    const ey = Y - fat * 0.2;
    oval(g, ex, ey, 2.2, 2.2, INK);
    oval(g, ex, ey, 1.6, 1.6, s.eye ?? '#ffffff');
    oval(g, ex - 0.2, ey, 0.95, 0.95, INK);
    oval(g, ex - 0.6, ey - 0.5, 0.4, 0.4, '#ffffff');
    line(g, INK, 0.9, [nose + 0.8 - snout * 0.6, Y + 1.8], [nose + 3.2, Y + 2.4]);
  };
}

const dots = (color: string, r: number, ...at: [number, number][]) => (g: G) => at.forEach(([x, y]) => oval(g, x, y, r, r, color));
/** Vảy hình cung xếp so le. */
const scales = (color: string) => (g: G) => {
  g.strokeStyle = color;
  g.lineWidth = 0.8;
  for (let row = 0; row < 6; row++)
    for (let x = 19 + (row % 2) * 2; x < 44; x += 4) {
      g.beginPath();
      g.arc(x, 7 + row * 3.4, 2, -1.2, 1.2);
      g.stroke();
    }
};
const both = (...all: ((g: G) => void)[]) => (g: G) => all.forEach((draw) => draw(g));

function boot(g: G): void {
  solid(g, 'M20 4 L35 4 L35 16 C41 17 48 18 49 24 L49 26 L20 26 Z', vertical(g, 4, 26, [[0, '#a8734a'], [1, '#7a4f33']]));
  solid(g, 'M19 25 L50 25 L50 28.6 L31 28.6 L31 27.4 L28 27.4 L28 28.6 L19 28.6 Z', '#4a3a36');
  solid(g, 'M19 3 L36 3 L36 7.4 L19 7.4 Z', '#c4936a', 1.2);
  for (const y of [11, 14.4, 17.8]) line(g, '#f1e3cf', 1.3, [28, y], [35.4, y + 1.4]);
  shape(g, 'M41 19.5 L46 21.5 L43.5 24 L39.5 22 Z', '#3a2a26');
  // rong bám
  line(g, '#4f9a53', 1.8, [21, 8], [18.6, 13], [21, 18], [18.4, 23]);
  oval(g, 17.4, 14, 2.2, 1.1, '#66c05a', 0.7);
  oval(g, 21.6, 19.6, 2.2, 1.1, '#66c05a', -0.6);
}
function can(g: G): void {
  g.save();
  g.translate(28, 16);
  g.rotate(-0.32);
  solid(g, 'M-9 -11 L9 -11 L9 9 C9 13 -9 13 -9 9 Z', vertical(g, -11, 12, [[0, '#dfe5ec'], [1, '#9aa6b3']]));
  box(g, -9, -5.6, 18, 10.6, 0, '#cf5a4a');
  shape(g, 'M-9 0.6 C-4 -4 3 4 9 -1.4 L9 2 C3 7 -4 -0.6 -9 4 Z', '#f3e6d3');
  // vết rỉ và chỗ móp
  oval(g, -5, 7.6, 2.4, 1.3, '#a8693c');
  oval(g, 5.6, -7.6, 1.9, 1.1, '#a8693c');
  line(g, 'rgba(16, 48, 61, 0.4)', 1.1, [9, -1], [5.4, 1], [9, 4]);
  oval(g, 0, -11, 9.6, 3.6, INK);
  oval(g, 0, -11, 8.8, 2.9, '#c3ccd6');
  oval(g, 1, -10.8, 5.4, 1.7, '#3a4652');
  solid(g, 'M-4 -12 L-13 -16 C-15 -15 -14 -12.6 -12.6 -12.4 L-5 -10 Z', '#dfe5ec', 1.2);
  g.restore();
}

export const SPECIES: Record<string, (g: G) => void> = {
  boot,
  old_can: can,
  // nhỏ, tròn mình, vây gai, sọc đứng mờ
  ca_ro: fish({ nose: 11, end: 40, fat: 9, back: '#5f7a43', side: '#8ea65a', belly: '#e4e2a8', fin: '#7a8c46', tail: 'round', dorsal: 'spiky', marks: (g) => [22, 27, 32, 37].forEach((x) => line(g, 'rgba(52, 72, 34, 0.42)', 2, [x, 5], [x + 1, 27])) }),
  // vàng, vảy rõ, có râu ngắn
  ca_chep: fish({ nose: 8, end: 41, fat: 8.6, back: '#e0962a', side: '#ffc64a', belly: '#fff0bd', fin: '#f08a3c', tail: 'fork', dorsal: 'long', whiskers: 1, marks: scales('rgba(176, 100, 16, 0.55)') }),
  ca_dieu_hong: fish({ nose: 9, end: 41, fat: 9.8, back: '#f0776d', side: '#ffa79b', belly: '#ffe3dc', fin: '#f58f86', tail: 'fan', dorsal: 'spiky', marks: dots('rgba(210, 74, 72, 0.4)', 1.6, [26, 9], [32, 12], [37, 15], [28, 20]) }),
  // dài, đầu dẹt, đốm hoa hai bên
  ca_loc: fish({ nose: 4, end: 44, fat: 6, back: '#39453a', side: '#66735a', belly: '#e8e3cf', fin: '#4e5a48', tail: 'round', dorsal: 'long', marks: dots('#232d26', 2.3, [17, 14], [23, 18], [29, 13.6], [34, 18], [39, 15]) }),
  // không vảy, da nâu vàng, nhiều râu
  ca_tre: fish({ nose: 6, end: 43, fat: 6.4, back: '#5b4a36', side: '#94784a', belly: '#f0dca2', fin: '#6f5a3e', tail: 'round', dorsal: 'long', whiskers: 3, eye: '#ffe9a8' }),
  // mình cao dẹp như chiếc lá, bạc
  ca_chim: fish({ nose: 13, end: 39, fat: 9.8, back: '#7f93a8', side: '#c3d0dc', belly: '#f6fafc', fin: '#8fa3b8', tail: 'fork', dorsal: 'tall', marks: (g) => line(g, 'rgba(82, 104, 128, 0.35)', 1.2, [17, 14], [28, 10], [39, 15]) }),
  // xám xanh, bụng trắng, râu dài, vây lưng nhọn
  ca_lang: fish({ nose: 5, end: 42, fat: 6.8, snout: 1.5, back: '#40596e', side: '#7d98ab', belly: '#f3f7f8', fin: '#526d82', tail: 'fork', dorsal: 'shark', whiskers: 2, marks: (g) => line(g, 'rgba(255, 255, 255, 0.5)', 1, [14, 16], [42, 16]) }),
  ca_map: fish({ nose: 6, end: 43, fat: 8, snout: 2.5, back: '#5a7390', side: '#86a0bb', belly: '#ffffff', fin: '#5a7390', tail: 'shark', dorsal: 'shark', marks: (g) => ([19, 21.4, 23.8].forEach((x) => line(g, '#33485f', 1, [x, 13], [x - 0.8, 18])), shape(g, 'M5 19 L9 19.4 L8 21 L11 19.6 L10.6 21.4 L13.6 19.6 L14 22 L4 23 Z', '#ffffff')) }),
  // lưng có hàng gai xương, mõm dài
  ca_tam: fish({ nose: 9, end: 43, fat: 6, snout: 6, back: '#4c4a58', side: '#807c8c', belly: '#f1ead9', fin: '#605c6e', tail: 'shark', dorsal: 'plates', whiskers: 1, marks: (g) => [18, 23, 28, 33, 38].forEach((x) => shape(g, `M${x} 14.6 l2.2 2 l-2.2 2 l-2.2 -2 Z`, '#d9d3e2')) }),
  // to kín khung, đầu lớn, vảy sẫm viền đỏ
  ca_ho: fish({ nose: 4, end: 43, fat: 10.8, back: '#3d5450', side: '#6f8f7e', belly: '#e9e6c4', fin: '#a8483c', tail: 'fork', dorsal: 'soft', marks: scales('rgba(24, 48, 44, 0.6)') }),
  ca_rong: fish({ nose: 5, end: 40, fat: 6.8, back: '#8e1f2b', side: '#dd3b3b', belly: '#ff9a6b', fin: '#b3222f', tail: 'flow', dorsal: 'long', whiskers: 1, eye: '#ffd34d', shine: '#ff7a5c', marks: scales('rgba(255, 214, 130, 0.85)') }),
  // koi trắng mảng cam vàng
  ca_vang_vip: fish({ nose: 7, end: 40, fat: 8.6, back: '#fff6df', side: '#ffffff', belly: '#fff3d2', fin: '#ffd873', tail: 'flow', dorsal: 'soft', whiskers: 1, shine: '#ffd34d', marks: both((g) => oval(g, 12, 9, 5.4, 4.6, '#ff8a2b'), (g) => oval(g, 25, 9, 6.4, 5.4, '#ffab1f'), (g) => oval(g, 36, 15, 4.4, 4.6, '#ff8a2b'), dots('#ffd34d', 1.1, [19, 19], [30, 20], [22, 14])) }),
  // dài, đuôi đỏ rực, vảy lớn
  ca_hai_tuong: fish({ nose: 3, end: 45, fat: 8, back: '#2f4a4c', side: '#5f8580', belly: '#cfd8bf', fin: '#d8453c', tail: 'round', dorsal: 'long', shine: '#ff9a86', marks: both(scales('rgba(20, 40, 44, 0.5)'), (g) => ([[33, 9], [38, 13], [35, 18], [42, 15]] as const).forEach(([x, y]) => oval(g, x, y, 2.4, 2, '#e2473f'))) }),
  // xanh đêm, chấm sao, vầng trăng ở má
  ca_than: fish({ nose: 7, end: 39, fat: 8.4, back: '#2b2f6e', side: '#5560c4', belly: '#bfe6ff', fin: '#8f9cff', tail: 'flow', dorsal: 'tall', eye: '#fff3b0', shine: '#9fb4ff', marks: both(dots('#ffffff', 0.9, [22, 9], [27, 14], [33, 11], [30, 19], [37, 16], [24, 20]), (g) => (oval(g, 27, 11, 3.4, 3.4, '#fff3b0'), oval(g, 28.6, 10, 2.9, 2.9, '#474fb0'))) }),
};
