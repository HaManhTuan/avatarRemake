import { blank, fromRows, type Palette, type Pixels, plot, stamp } from '../pixelArt.ts';

const W = 480;
const H = 240;

/** Chỗ đứng câu, tính theo bàn chân: hai bờ và trên cầu. `face` là hướng quay mặt ra ao. */
export const ECO_SPOTS = {
  left: { x: 80, y: 182, face: 'right' },
  right: { x: 400, y: 182, face: 'left' },
  bridge: { x: 240, y: 142, face: 'right' },
} as const;
/** Chỗ đứng của 3 NPC. */
export const ECO_NPCS = { rod: { x: 424, y: 116 }, food: { x: 224, y: 232 }, fish: { x: 340, y: 232 } } as const;

const PROPS: Palette = {
  K: '#4a2a20', B: '#a86c3b', b: '#7c4e2c', D: '#d39a5c', Y: '#f2d58a', y: '#d3aa58', W: '#ffffff', w: '#dfe8ea', R: '#e2473f', r: '#b2322d',
  G: '#4fab45', g: '#2c7434', L: '#7fd055', O: '#f5a02c', P: '#ff8fb4', S: '#c5ccd4', s: '#8b939e', C: '#6cc6f5', c: '#3a8fc4',
};
const DUCK = ['..KKK.....', '.KWWWK....', 'OOWKWK...K', '.OWWWKKKKW', '..KWWWWWWK', '..KWWwwWWK', '...KWWWWK.', 'wwwwwwwwww'];
const PALM = [
  '....ggg..gGg....', '..gGGGGgGGGGgg..', '.gGGgGGGGGgGGGg.', 'gGg.gGgbgGgg.gGg', 'gg.gGg.bb.gGg.gg', 'g..gg..bB..gg..g', '...g...bB...g...',
  '.......bB.......', '......bB........', '......bB........', '......bB........', '.....bB.........', '.....bB.........', '.....bB.........',
];
const HOUSE = [
  '......YYYYYYYY......', '....YYYyYYYyYYYY....', '..YYYyYYYYYYyYYYYY..', '.YYYYYYyYYYYYYyYYYY.', 'YYyYYYYYYYyYYYYYYyYY', 'yyyyyyyyyyyyyyyyyyyy',
  '..wWWWWWWWWWWWWWWw..', '..wWWbbWWbbbWWbbWw..', '..wWWbbWWbbbWWbbWw..', '..wWWWWWWbbbWWWWWw..', '..wwwwwwwbbbwwwwww..',
];
const BOAT = [
  '..............KK..................', '..............KB..................', '.........KKKKKKKKKKKK.............', '........KYYyYYyYYyYYyK............', '.......KYYyYYyYYyYYyYYK...........',
  '......KYYyYYyYYyYYyYYyYK..........', '......KyyyyyyyyyyyyyyyyK..........', 'KK....KbK....KRRK....KbK.......KK.', 'KBKK..KbK....KRRK....KbK....KKKBK.', '.KDBKKKKKKKKKKKKKKKKKKKKKKKKBBDK..',
  '..KDDDDDDDDDDDDDDDDDDDDDDDDDDDK...', '...KBBBBBBBBBBBBBBBBBBBBBBBBBK....', '....KKbbbbbbbbbbbbbbbbbbbbbKK.....', '......KKKKKKKKKKKKKKKKKKKKK.......',
];
const BASKET = ['..KKKKKKK..', '.KCCcCCcCK.', 'KcCCCcCCCcK', 'KKKKKKKKKKK', 'KBDBDBDBDBK', 'KDBDBDBDBDK', '.KDBDBDBDK.', '..KKKKKKK..'];

/** Số giả ngẫu nhiên cố định, để cảnh luôn giống nhau. */
const noise = (x: number, y: number) => {
  let n = Math.imul(Math.floor(x), 374761393) ^ Math.imul(Math.floor(y), 668265263);
  n = Math.imul(n ^ (n >>> 15), 1274126177);
  n = Math.imul(n ^ (n >>> 13), 2246822519);
  return ((n ^ (n >>> 16)) >>> 0) / 2 ** 32;
};
// Ma trận Bayer 4x4 để chuyển màu kiểu pixel
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)]! + 0.5) / 16;

/** Hồ Sinh Thái: ao làng viền đá nhìn chếch từ trên, cầu tre nối hai bờ. */
export function drawEcoLake(): Pixels {
  const p = blank(W, H);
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

  /** Khoảng cách tới viền ao bo góc; âm là ở trong nước. */
  const pond = { x0: 98, x1: 382, y0: 84, y1: 196, r: 26 };
  const sdf = (x: number, y: number) => {
    const dx = Math.abs(x - (pond.x0 + pond.x1) / 2) - (pond.x1 - pond.x0) / 2 + pond.r;
    const dy = Math.abs(y - (pond.y0 + pond.y1) / 2) - (pond.y1 - pond.y0) / 2 + pond.r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - pond.r;
  };
  const blob = (x: number, y: number, r: number, k = 0.85) => {
    disc(x, y, r + 1, r * k + 1, '#23582f');
    disc(x, y, r, r * k, '#378a3d');
    disc(x - 1, y - r * 0.2, r * 0.75, r * k * 0.65, '#4fab45');
    disc(x - r * 0.25, y - r * 0.4, r * 0.4, r * k * 0.3, '#7fd055');
  };

  // Trời, mây
  bands(0, 44, ['#6cc6f5', '#9adcf9', '#d3f3fb']);
  for (const [x, y, s] of [[92, 12, 0.7], [330, 10, 0.8], [196, 20, 0.45]] as const)
    for (const [dx, dy, r] of [[-16, 3, 8], [-5, -2, 11], [8, 0, 9], [18, 4, 6]] as const) disc(x + dx * s, y + dy * s, r * s * 1.2, r * s * 0.8, '#ffffff');
  for (const [x, y] of [[250, 9], [259, 13], [242, 14]] as const)
    for (const [dx, dy] of [[-3, -1], [-2, -2], [-1, -1], [0, 0], [1, -1], [2, -2], [3, -1]] as const) dot(x + dx, y + dy, '#4b7f9a');

  // Làng xa: lũy tre, nhà tranh, dừa, đình làng ở giữa
  for (let x = 0; x < W; x++) {
    const top = 30 - 5 * Math.sin(x / 41 + 1) - 2 * Math.sin(x / 13);
    for (let y = top; y < 52; y++) dot(x, y, y < top + 2 ? '#a6dcae' : '#86c99a');
  }
  for (let i = 0; i < 44; i++) {
    const x = i * 11.2 + noise(i, 1) * 6;
    if (x > 196 && x < 284) continue;
    blob(x, 44 - noise(i, 2) * 4, 5 + noise(i, 3) * 3);
  }
  for (const x of [120, 300, 372]) stamp(p, fromRows(HOUSE, PROPS), x, 39);
  for (const x of [104, 150, 346, 398]) stamp(p, fromRows(PALM, PROPS), x, 32);
  // đình: mái ngói cong hai tầng, cột gỗ
  const roof = (cx: number, y: number, w: number, hgt: number) => {
    for (let r = 0; r < hgt; r++) {
      const half = w - (hgt - r) * 2.2;
      for (let x = -half; x <= half; x++) dot(cx + x, y + r, r === 0 || Math.abs(x) > half - 1 ? '#6e2a20' : (x + r) & 2 ? '#c9553a' : '#b2452f');
    }
    for (const k of [-1, 1]) for (let e = 0; e < 5; e++) rect(cx + k * (w - 2 + e), y + hgt - 1 - e * 0.8, 1, 2, '#6e2a20');
  };
  rect(210, 36, 60, 16, '#6b4327');
  rect(212, 37, 56, 15, '#f3e2b8');
  for (let x = 213; x < 268; x += 9) rect(x, 37, 3, 15, '#8d3a2a');
  rect(235, 40, 10, 12, '#4a2a20');
  roof(240, 25, 40, 11);
  roof(240, 17, 26, 8);

  // Ruộng lúa và mương nước, chỗ của thành phố trong bản cũ
  for (let y = 52; y < 64; y++) for (let x = 0; x < W; x++) dot(x, y, (y - 52) % 4 === 3 ? '#7aa83a' : noise(x, y) > 0.55 ? '#e8d25a' : '#c6cf4c');
  rect(0, 51, W, 1, '#5b8a34');
  rect(0, 64, W, 5, '#5cc3df');
  for (let x = 0; x < W; x += 13) rect(x + noise(x, 5) * 6, 65 + noise(x, 6) * 3, 5, 1, '#d3f6fb');

  // Bãi cỏ
  for (let y = 69; y < H; y++)
    for (let x = 0; x < W; x++) {
      const n = noise(x, y);
      dot(x, y, y === 69 ? '#a8f06a' : n > 0.985 ? '#b5ee74' : n < 0.025 ? '#55ad40' : ((x >> 4) + (y >> 4)) & 1 ? '#7ed04e' : '#76c948');
    }
  // hàng rào tre sau ao
  for (let x = 4; x < W; x += 12) {
    rect(x, 66, 3, 11, '#4a2a20');
    rect(x + 1, 66, 1, 10, '#d3aa58');
  }
  for (const y of [68, 72]) rect(0, y, W, 1, '#a86c3b');

  // Lối gạch đỏ ở hai bờ, nối nhau bằng lối đất phía trước
  for (let x = 0; x < W; x++)
    for (let y = 206; y < H; y++) {
      const top = 208 + 2 * Math.sin(x / 17) + noise(x, 40) * 1.5;
      if (y >= top) dot(x, y, y < top + 1.5 ? '#c99b58' : noise(x, y) > 0.95 ? '#c99b58' : '#e6c07c');
    }
  for (const x0 of [52, 394]) {
    rect(x0 - 1, 77, 36, H - 77, '#7a3b2a');
    for (let y = 78, row = 0; y < H; y += 5, row++)
      for (let x = x0 - (row & 1) * 5; x < x0 + 34; x += 10) {
        const c = ['#d98a63', '#cf7c56', '#e09a72'][Math.floor(noise(x, y) * 3)]!;
        for (let i = 0; i < 9; i++) if (x + i >= x0 && x + i < x0 + 34) rect(x + i, y, 1, 4, c);
      }
  }

  // Nước ao: sẫm dưới mép trên, sáng dần xuống dưới
  const WATER = ['#2f93bd', '#48b1d6', '#63c5e3', '#7fd6ec'];
  for (let y = pond.y0; y <= pond.y1; y++)
    for (let x = pond.x0; x <= pond.x1; x++) {
      if (sdf(x, y) > 0) continue;
      const t = Math.min(1, (y - pond.y0) / 80) * (WATER.length - 1);
      dot(x, y, sdf(x, y - 7) > 0 ? '#2478a0' : WATER[Math.min(3, Math.floor(t + dither(x, y)))]!);
    }
  for (let y = 96; y < 190; y += 4)
    for (let x = 104; x < 370; x += 12) {
      const n = noise(x, y);
      const lx = x + noise(y, x) * 9;
      if (n > 0.38 || sdf(lx, y) > -9 || sdf(lx + 10, y) > -9) continue;
      rect(lx, y, 3 + n * 16, 1, n < 0.14 ? '#e3fafd' : '#a5e6f2');
    }
  // đá kè quanh ao
  const stones: [number, number][] = [];
  for (let a = 0; a < 2000; a++) {
    const t = (a / 2000) * Math.PI * 2;
    let [lo, hi] = [0, 260];
    const [cx, cy] = [240, 140];
    while (hi - lo > 0.3) {
      const m = (lo + hi) / 2;
      if (sdf(cx + Math.cos(t) * m, cy + Math.sin(t) * m) > 1) hi = m;
      else lo = m;
    }
    const [x, y] = [cx + Math.cos(t) * lo, cy + Math.sin(t) * lo];
    const prev = stones.at(-1);
    if (!prev || (Math.hypot(x - prev[0], y - prev[1]) > 9.5 && Math.hypot(x - stones[0]![0], y - stones[0]![1]) > 7)) stones.push([x, y]);
  }
  stones.sort((a, b) => a[1] - b[1]);
  stones.forEach(([x, y], i) => {
    const r = 5 + noise(i, 21) * 1.4;
    disc(x, y, r + 1, r * 0.78 + 1, '#4d5a55');
    disc(x, y, r, r * 0.78, '#93a39a');
    disc(x - 0.8, y - 1.2, r * 0.72, r * 0.42, '#c3cfc4');
    if (i % 5 === 0) disc(x + 2, y + 1, 2, 1.2, '#6fae55');
  });

  // Sen, bèo, vịt, thuyền nan
  for (const [x, y] of [[122, 104], [138, 100], [130, 112], [352, 104], [340, 98], [356, 178], [342, 184], [126, 180]] as const) {
    disc(x, y + 1, 8, 3, '#1f7a99');
    disc(x, y, 7, 2.6, '#3f9b47');
    disc(x - 1, y - 0.6, 5, 1.6, '#66c05a');
  }
  for (const [x, y] of [[131, 104], [349, 99], [351, 176]] as const) {
    disc(x, y, 3.6, 2.6, '#f27fae');
    disc(x, y - 1, 2, 2, '#ffc4dc');
    dot(x, y - 1, '#ffe26b');
  }
  stamp(p, fromRows(BOAT, PROPS), 262, 92);
  rect(268, 106, 24, 1, '#e3fafd');
  for (const [x, y] of [[176, 100], [192, 106], [292, 172]] as const) stamp(p, fromRows(DUCK, PROPS), x, y);

  // Cầu tre nối hai bờ
  const [bx, bw, by] = [84, 312, 142];
  for (let x = bx + 26; x < bx + bw - 10; x += 37) {
    for (const k of [0, 5]) {
      rect(x + k, by + 6, 4, 15, '#4a2a20');
      rect(x + k + 1, by + 6, 2, 14, '#a9b552');
    }
    rect(x - 3, by + 21, 15, 1, '#e3fafd');
  }
  rect(bx + 16, by + 10, bw - 32, 4, '#2b86ab');
  rect(bx, by - 11, bw, 21, '#4a2a20');
  for (let x = bx + 1; x < bx + bw - 1; x += 7) {
    const c = ['#d79a58', '#cd8e4c', '#dfa565'][Math.floor(noise(x, 3) * 3)]!;
    rect(x, by - 10, 6, 15, c);
    rect(x, by - 10, 6, 1, '#f0c288');
    dot(x + 1, by - 8, '#7c4e2c');
    dot(x + 1, by + 3, '#7c4e2c');
    rect(x, by + 6, 6, 3, '#8d5a32');
  }
  // tay vịn tre phía sau và cờ đuôi nheo ở hai đầu cầu
  for (let x = bx + 4; x < bx + bw; x += 38) {
    rect(x - 1, by - 24, 4, 14, '#4a2a20');
    rect(x, by - 23, 2, 13, '#c4d86a');
  }
  rect(bx + 4, by - 21, bw - 8, 3, '#4a2a20');
  rect(bx + 4, by - 20, bw - 8, 1, '#c4d86a');
  for (const [x0, x1] of [[bx + 5, bx + 81], [bx + bw - 81, bx + bw - 5]] as const) {
    for (let x = x0; x <= x1; x++) {
      const t = (x - x0) / (x1 - x0);
      const y = Math.round(by - 19 + 12 * t * (1 - t));
      const k = (x - x0) % 11;
      if (k > 7 || x - x0 < 2 || x > x1 - 6) continue;
      const c = ['#e2473f', '#ffd34d', '#4fab45', '#ff8fb4'][Math.floor((x - x0) / 11) % 4]!;
      for (let d = 1; d <= 6 - Math.abs(k - 3) * 1.6; d++) dot(x, y + d, c);
    }
  }

  // Hoa và đá trên cỏ như bản cũ
  for (let i = 0; i < 46; i++) {
    const side = i % 3;
    const x = side === 0 ? noise(i, 31) * 48 : side === 1 ? 432 + noise(i, 31) * 46 : 100 + noise(i, 31) * 280;
    const y = side === 2 ? 74 + noise(i, 32) * 3 : 84 + noise(i, 32) * 118;
    const c = ['#ffffff', '#ffd34d', '#ff8fb4'][i % 3]!;
    if (i % 4 === 3 && side !== 2) {
      disc(x, y, 4, 2.8, '#4d5a55');
      disc(x, y, 3, 2, '#a9b6ab');
      continue;
    }
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) dot(x + a, y + b, c);
    dot(x, y, '#f5a02c');
    dot(x, y + 2, '#3f9436');
  }

  // Cây đa và ghế đá, chỗ ngồi nghỉ ở bờ trái
  const [tx, ty] = [24, 132];
  disc(tx, ty, 25, 5, '#4fa53c');
  for (let y = 88; y <= ty; y++) {
    const w = 7 + Math.max(0, y - ty + 12) * 0.6;
    for (let x = -w; x <= w; x++) dot(tx + x, y, Math.abs(x) > w - 1.2 ? '#4a2a20' : x < -w * 0.3 ? '#a86c3b' : x > w * 0.45 ? '#6b4327' : '#8a5630');
  }
  const crown = [[-20, -50, 17], [20, -52, 17], [0, -66, 23], [-12, -70, 16], [14, -72, 16], [0, -46, 17]].map(([x, y, r]) => [tx + x!, ty + y!, r!] as const);
  for (const [x, y, r] of crown) disc(x, y, r + 1.2, r * 0.9 + 1.2, '#23582f');
  for (const [x, y, r] of crown) disc(x, y, r, r * 0.9, '#378a3d');
  for (const [x, y, r] of crown) disc(x - 2, y - 3, r * 0.8, r * 0.68, '#4fab45');
  for (const [x, y, r] of crown) disc(x - 4, y - 5, r * 0.5, r * 0.38, '#7fd055');
  for (let i = 0; i < 70; i++) {
    const [cx, cy, r] = crown[i % crown.length]!;
    const a = noise(i, 11) * 6.283;
    const d = Math.sqrt(noise(i, 12)) * r * 0.85;
    const c = Math.sin(a) < 0 ? '#a4e46c' : '#2c7434';
    const [x, y] = [cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.9];
    dot(x, y, c);
    dot(x + 1, y, c);
    dot(x + 1, y + 1, c);
  }
  // rễ đa buông
  for (const [x, l] of [[-16, 14], [-11, 20], [13, 17], [18, 11]] as const) rect(tx + x, ty - 38, 1, l, '#6b4327');
  rect(8, 146, 32, 5, '#6d7480');
  rect(9, 145, 30, 3, '#c5ccd4');
  rect(9, 145, 30, 1, '#eef2f5');
  rect(12, 151, 5, 6, '#8b939e');
  rect(31, 151, 5, 6, '#8b939e');

  // Lều Lão Ngư ở bờ phải
  const hut = { x: 438, y: 114 };
  rect(hut.x + 2, 82, 28, 34, '#4a2a20');
  rect(hut.x + 3, 83, 26, 32, '#c98a4c');
  for (let x = 6; x < 29; x += 5) rect(hut.x + x, 83, 1, 32, '#a86c3b');
  rect(hut.x + 9, 92, 14, 24, '#4a2a20');
  rect(hut.x + 10, 93, 12, 23, '#5e3a24');
  for (let y = 0; y < 19; y++)
    for (let x = -5 - y; x <= 5 + y; x++) dot(hut.x + 16 + x, 66 + y, Math.abs(x) === 5 + y || y === 18 || y === 0 ? '#4a2a20' : noise(x + 90, Math.floor(y / 3)) > 0.6 ? '#d3aa58' : '#f2d58a');
  for (const x of [32, 35]) for (let y = 0; y < 36; y++) dot(hut.x + x + y * 0.1, 116 - y, y < 8 ? '#4a2a20' : '#8a5630');
  // lũy tre ở bờ phải
  for (const [x, hgt] of [[462, 58], [468, 70], [474, 62]] as const) {
    rect(x - 1, 196 - hgt, 5, hgt, '#3d6b2a');
    rect(x, 196 - hgt, 3, hgt, '#8fbf4d');
    for (let y = 204 - hgt; y < 194; y += 9) rect(x, y, 3, 1, '#4f7a2c');
  }
  for (const [x, y] of [[458, 140], [470, 130], [477, 146], [464, 152], [474, 160]] as const) blob(x, y, 7, 0.6);

  // Xe đẩy của Cô Hàng Rong
  const cart = { x: ECO_NPCS.food.x - 46 };
  rect(cart.x + 14, 180, 3, 40, '#6b4327');
  for (let x = -22; x <= 22; x++) {
    const top = 185 - Math.sqrt(1 - (x / 23) ** 2) * 13;
    for (let y = Math.round(top); y <= 186 + (Math.abs(x) % 8 < 4 ? 1 : 0); y++) dot(cart.x + 15 + x, y, y < top + 1 || Math.abs(x) === 22 ? '#4a2a20' : Math.floor((x + 28) / 8) % 2 ? '#fff4e0' : '#e2473f');
  }
  rect(cart.x, 209, 32, 16, '#4a2a20');
  rect(cart.x + 1, 210, 30, 4, '#f0c288');
  rect(cart.x + 1, 214, 30, 10, '#3a9fb0');
  for (let x = 3; x < 30; x += 6) rect(cart.x + x, 216, 3, 6, '#7fd3dc');
  for (const [x, c] of [[4, '#ff8fb4'], [10, '#f5a02c'], [16, '#66c05a'], [23, '#ffffff']] as const) {
    rect(cart.x + x, 203, 5, 6, '#4a2a20');
    rect(cart.x + x + 1, 204, 3, 5, c);
  }
  for (const x of [6, 25]) {
    disc(cart.x + x, 227, 4.5, 4.5, '#4a2a20');
    disc(cart.x + x, 227, 2, 2, '#c5ccd4');
  }

  // Quầy cân cá của Thương Lái
  const stall = { x: ECO_NPCS.fish.x - 62 };
  rect(stall.x, 212, 44, 18, '#4a2a20');
  rect(stall.x + 1, 213, 42, 4, '#f0c288');
  rect(stall.x + 1, 217, 42, 12, '#a86c3b');
  for (let x = 8; x < 42; x += 9) rect(stall.x + x, 217, 1, 12, '#7c4e2c');
  rect(stall.x + 32, 194, 2, 18, '#4a2a20');
  rect(stall.x + 23, 196, 20, 2, '#4a2a20');
  for (const x of [23, 42]) rect(stall.x + x, 198, 1, 6, '#8b939e');
  for (const x of [20, 39]) {
    rect(stall.x + x, 204, 8, 1, '#4a2a20');
    rect(stall.x + x + 1, 205, 6, 2, '#ffd34d');
  }
  stamp(p, fromRows(BASKET, PROPS), stall.x + 4, 205);
  stamp(p, fromRows(BASKET, PROPS), stall.x - 13, 224);

  // Cổng tre về làng ở góc trái
  for (const x of [4, 36]) {
    rect(x - 1, 184, 7, 50, '#4a2a20');
    rect(x, 184, 5, 49, '#8fbf4d');
    rect(x + 1, 184, 1, 49, '#c4e57f');
    for (let y = 192; y < 232; y += 9) rect(x, y, 5, 1, '#4f7a2c');
  }
  rect(-2, 178, 50, 9, '#4a2a20');
  rect(-1, 179, 48, 7, '#d39a5c');
  rect(-1, 179, 48, 1, '#f0c288');
  for (let i = 0; i < 4; i++) rect(14 + i, 182 - i, 1, 1 + i * 2, '#e2473f');
  rect(18, 181, 12, 3, '#e2473f');
  return p;
}
