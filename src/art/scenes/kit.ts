import { type Palette, type Pixels, plot } from '../pixelArt.ts';

export const W = 480;
export const H = 240;

export const PROPS: Palette = {
  K: '#4a2a20', B: '#a86c3b', b: '#7c4e2c', D: '#d39a5c', Y: '#f2d58a', y: '#d3aa58', W: '#ffffff', w: '#dfe8ea', R: '#e2473f', r: '#b2322d',
  G: '#4fab45', g: '#2c7434', L: '#7fd055', O: '#f5a02c', P: '#ff8fb4', S: '#c5ccd4', s: '#8b939e', C: '#6cc6f5', c: '#3a8fc4',
};
export const DUCK = ['..KKK.....', '.KWWWK....', 'OOWKWK...K', '.OWWWKKKKW', '..KWWWWWWK', '..KWWwwWWK', '...KWWWWK.', 'wwwwwwwwww'];
export const PALM = [
  '....ggg..gGg....', '..gGGGGgGGGGgg..', '.gGGgGGGGGgGGGg.', 'gGg.gGgbgGgg.gGg', 'gg.gGg.bb.gGg.gg', 'g..gg..bB..gg..g', '...g...bB...g...',
  '.......bB.......', '......bB........', '......bB........', '......bB........', '.....bB.........', '.....bB.........', '.....bB.........',
];
export const HOUSE = [
  '......YYYYYYYY......', '....YYYyYYYyYYYY....', '..YYYyYYYYYYyYYYYY..', '.YYYYYYyYYYYYYyYYYY.', 'YYyYYYYYYYyYYYYYYyYY', 'yyyyyyyyyyyyyyyyyyyy',
  '..wWWWWWWWWWWWWWWw..', '..wWWbbWWbbbWWbbWw..', '..wWWbbWWbbbWWbbWw..', '..wWWWWWWbbbWWWWWw..', '..wwwwwwwbbbwwwwww..',
];
export const BOAT = [
  '..............KK..................', '..............KB..................', '.........KKKKKKKKKKKK.............', '........KYYyYYyYYyYYyK............', '.......KYYyYYyYYyYYyYYK...........',
  '......KYYyYYyYYyYYyYYyYK..........', '......KyyyyyyyyyyyyyyyyK..........', 'KK....KbK....KRRK....KbK.......KK.', 'KBKK..KbK....KRRK....KbK....KKKBK.', '.KDBKKKKKKKKKKKKKKKKKKKKKKKKBBDK..',
  '..KDDDDDDDDDDDDDDDDDDDDDDDDDDDK...', '...KBBBBBBBBBBBBBBBBBBBBBBBBBK....', '....KKbbbbbbbbbbbbbbbbbbbbbKK.....', '......KKKKKKKKKKKKKKKKKKKKK.......',
];
export const BASKET = ['..KKKKKKK..', '.KCCcCCcCK.', 'KcCCCcCCCcK', 'KKKKKKKKKKK', 'KBDBDBDBDBK', 'KDBDBDBDBDK', '.KDBDBDBDK.', '..KKKKKKK..'];

/** Số giả ngẫu nhiên cố định, để cảnh luôn giống nhau. */
export const noise = (x: number, y: number) => {
  let n = Math.imul(Math.floor(x), 374761393) ^ Math.imul(Math.floor(y), 668265263);
  n = Math.imul(n ^ (n >>> 15), 1274126177);
  n = Math.imul(n ^ (n >>> 13), 2246822519);
  return ((n ^ (n >>> 16)) >>> 0) / 2 ** 32;
};
// Ma trận Bayer 4x4 để chuyển màu kiểu pixel
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const dither = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)]! + 0.5) / 16;

/** Cọ vẽ hình khối lên một lớp. */
export function brushes(p: Pixels) {
  const dot = (x: number, y: number, c: string) => plot(p, Math.round(x), Math.round(y), c);
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  };
  const disc = (cx: number, cy: number, rx: number, ry: number, c: string) => {
    for (let y = -Math.ceil(ry); y <= ry; y++)
      for (let x = -Math.ceil(rx); x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) dot(cx + x, cy + y, c);
  };
  const bands = (y0: number, y1: number, colors: string[]) => {
    for (let y = y0; y < y1; y++)
      for (let x = 0; x < W; x++) {
        const t = ((y - y0) / (y1 - y0)) * (colors.length - 1);
        dot(x, y, colors[Math.min(colors.length - 1, Math.floor(t + dither(x, y)))]!);
      }
  };

  const blob = (x: number, y: number, r: number, k = 0.85) => {
    disc(x, y, r + 1, r * k + 1, '#23582f');
    disc(x, y, r, r * k, '#378a3d');
    disc(x - 1, y - r * 0.2, r * 0.75, r * k * 0.65, '#4fab45');
    disc(x - r * 0.25, y - r * 0.4, r * 0.4, r * k * 0.3, '#7fd055');
  };

  const roof = (cx: number, y: number, w: number, hgt: number) => {
    for (let r = 0; r < hgt; r++) {
      const half = w - (hgt - r) * 2.2;
      for (let x = -half; x <= half; x++) dot(cx + x, y + r, r === 0 || Math.abs(x) > half - 1 ? '#6e2a20' : (x + r) & 2 ? '#c9553a' : '#b2452f');
    }
    for (const k of [-1, 1]) for (let e = 0; e < 5; e++) rect(cx + k * (w - 2 + e), y + hgt - 1 - e * 0.8, 1, 2, '#6e2a20');
  };
  return { dot, rect, disc, bands, blob, roof };
}
