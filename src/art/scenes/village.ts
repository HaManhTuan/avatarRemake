import { type LakeId, LAKES } from '../../core/data/lakes.ts';
import { SCENES } from '../../core/data/scenes.ts';
import type { SceneArt } from '../bakeScene.ts';
import { blank, fromRows, stamp } from '../pixelArt.ts';
import { brushes, H, HOUSE, noise, PALM, PROPS, W } from './kit.ts';

const INK = '#4a2a20';

/** Cảnh nhìn qua vòm cổng, để nhận ra hồ trước khi đọc tên. */
const VIEWS: Record<LakeId, { sky: string[]; orb: string; hill: string; water: string; glint: string; flag: string }> = {
  lake_eco: { sky: ['#6cc6f5', '#d3f3fb'], orb: '#ffffff', hill: '#4fab45', water: '#48b1d6', glint: '#d3f6fb', flag: '#4fab45' },
  lake_deep: { sky: ['#e2563f', '#ff9a4d', '#ffd98a'], orb: '#fff1b0', hill: '#8a3d4a', water: '#d9713f', glint: '#ffd98a', flag: '#f5a02c' },
  lake_moon: { sky: ['#1f2354', '#3a3f86', '#6a63b0'], orb: '#fff6c8', hill: '#1d2c4f', water: '#33448c', glint: '#c9d4ff', flag: '#5b63c9' },
};

/** Làng: ba cổng ngói nhìn ra ba hồ, sân gạch ở giữa. */
export function drawVillage(): SceneArt {
  const p = blank(W, H);
  const { dot, rect, disc, bands, blob, roof } = brushes(p);

  // Trời, mây, lũy tre xa
  bands(0, 60, ['#6cc6f5', '#9adcf9', '#d3f3fb']);
  for (const [x, y, s] of [[160, 20, 0.9], [322, 14, 0.8], [18, 16, 0.6], [462, 22, 0.6]] as const)
    for (const [dx, dy, r] of [[-16, 3, 8], [-5, -2, 11], [8, 0, 9], [18, 4, 6]] as const) disc(x + dx * s, y + dy * s, r * s * 1.2, r * s * 0.8, '#ffffff');
  for (let x = 0; x < W; x++) {
    const top = 50 - 6 * Math.sin(x / 38) - 2 * Math.sin(x / 11);
    for (let y = top; y < 80; y++) dot(x, y, y < top + 2 ? '#a6dcae' : '#86c99a');
  }
  for (let i = 0; i < 46; i++) blob(i * 10.8 + noise(i, 1) * 6, 74 - noise(i, 2) * 6, 7 + noise(i, 3) * 4);
  for (const x of [136, 186, 292, 344, 6, 456]) stamp(p, fromRows(PALM, PROPS), x, 56);
  stamp(p, fromRows(HOUSE, PROPS), 293, 69);

  // Bãi cỏ
  for (let y = 80; y < H; y++)
    for (let x = 0; x < W; x++) {
      const n = noise(x, y);
      dot(x, y, y === 80 ? '#a8f06a' : n > 0.985 ? '#b5ee74' : n < 0.025 ? '#55ad40' : ((x >> 4) + (y >> 4)) & 1 ? '#7ed04e' : '#76c948');
    }
  // hàng rào tre nối các cổng
  for (let x = 4; x < W; x += 9) {
    rect(x, 88, 4, 20, INK);
    rect(x + 1, 87, 2, 20, x % 2 ? '#d3aa58' : '#c4d86a');
  }
  for (const y of [92, 101]) {
    rect(0, y, W, 3, INK);
    rect(0, y, W, 2, '#d39a5c');
  }
  // giậu râm bụt trước rào
  for (let i = 0; i < 60; i++) {
    const x = i * 8.2 + noise(i, 7) * 4;
    blob(x, 108 - noise(i, 8) * 2, 5 + noise(i, 9) * 2, 0.75);
    if (i % 3 === 0) {
      disc(x, 106, 1.6, 1.4, '#e2473f');
      dot(x, 106, '#ffe26b');
    }
  }

  // Sân gạch và lối gạch ra từng cổng
  const bricks = (x0: number, y0: number, w: number, h: number) => {
    rect(x0 - 2, y0 - 2, w + 4, h + 4, '#7a3b2a');
    rect(x0 - 1, y0 - 1, w + 2, h + 2, '#a9b6ab');
    for (let y = y0, row = 0; y < y0 + h; y += 5, row++)
      for (let x = x0 - (row & 1) * 5; x < x0 + w; x += 10) {
        const c = ['#d98a63', '#cf7c56', '#e09a72'][Math.floor(noise(x, y) * 3)]!;
        for (let i = 0; i < 10; i++)
          for (let j = 0; j < 5 && y + j < y0 + h; j++) if (x + i >= x0 && x + i < x0 + w) dot(x + i, y + j, i === 9 || j === 4 ? '#a65a40' : c);
      }
  };
  const gates = LAKES.map((l) => ({ id: l.id, ...SCENES.village.targets[`gate_${l.id}`]! }));
  for (const { stand } of gates) bricks(stand.x - 17, 114, 34, 42);
  const board = SCENES.village.targets.quest_board!;
  bricks(board.stand.x - 13, 124, 26, 32);
  bricks(22, 152, 436, 62);
  // hoa sen lát giữa sân, nơi nhân vật xuất hiện
  const { x: sx, y: sy } = SCENES.village.spawn;
  disc(sx, sy - 6, 37, 16, '#7a3b2a');
  disc(sx, sy - 6, 35, 14.5, '#f0d9a8');
  disc(sx, sy - 6, 31, 12.5, '#c9654a');
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    disc(sx + Math.cos(a) * 20, sy - 6 + Math.sin(a) * 8, 5, 2.4, '#f0d9a8');
  }
  disc(sx, sy - 6, 9, 3.8, '#f0d9a8');
  disc(sx, sy - 6, 6, 2.6, '#ffd34d');

  for (const g of gates) drawGate(g.stand.x, g.id);
  drawBoard(board.stand.x);

  // Chum nước, cây rơm và luống hoa: nằm sát rào hoặc dưới chân cảnh nên không vướng lối
  const jar = (x: number, y: number) => {
    disc(x, y + 1, 9, 3, '#4fa53c');
    disc(x, y - 7, 8, 8, INK);
    disc(x, y - 7, 7, 7, '#a65a34');
    disc(x - 2, y - 9, 3, 4, '#d28a58');
    rect(x - 6, y - 16, 12, 3, INK);
    rect(x - 5, y - 15, 10, 1, '#6cc6f5');
  };
  jar(134, 116);
  jar(188, 116);
  const straw = { x: 336, y: 117 };
  disc(straw.x, straw.y, 21, 4, '#4fa53c');
  for (let y = 0; y < 38; y++) {
    const half = 18 * Math.sqrt(Math.min(1, (y + 1) / 26));
    for (let x = -half; x <= half; x++)
      dot(straw.x + x, straw.y - 37 + y, Math.abs(x) > half - 1.2 || y === 37 ? INK : noise(x + 50, y >> 1) > 0.62 ? '#c9963f' : x < -half * 0.3 ? '#f7dd8a' : '#e6c05e');
  }
  rect(straw.x - 1, straw.y - 45, 3, 10, INK);
  for (let i = 0; i < 74; i++) {
    const x = 4 + i * 6.4 + noise(i, 31) * 4;
    const y = 229 + noise(i, 32) * 7;
    rect(x - 2, y + 2, 5, 2, '#3f9436');
    const c = ['#ffffff', '#ffd34d', '#ff8fb4', '#e2473f'][i % 4]!;
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) dot(x + a, y + b, c);
    dot(x, y, '#f5a02c');
  }
  return { background: p, props: {} };

  /** Cổng làng: mái ngói hai tầng, cột vôi có câu đối, vòm nhìn ra hồ. Tên hồ được ghi lên hoành phi. */
  function drawGate(cx: number, id: LakeId): void {
    const v = VIEWS[id];
    const base = 116;
    // tầng trên
    rect(cx - 17, 27, 34, 12, INK);
    rect(cx - 16, 28, 32, 11, '#f3e2b8');
    for (const x of [-12, -4, 4]) {
      rect(cx + x, 30, 8, 7, INK);
      rect(cx + x + 1, 31, 6, 6, '#c9553a');
      rect(cx + x + 3, 31, 1, 6, '#ffd34d');
    }
    // thân cổng
    rect(cx - 41, 45, 82, base - 45, INK);
    rect(cx - 40, 46, 80, base - 47, '#f3e2b8');
    for (let y = 62; y < base - 6; y++) for (let x = -40; x < 40; x++) if (noise(cx + x, y) > 0.975) dot(cx + x, y, '#dcc08a');
    for (const x of [-41, 19]) {
      rect(cx + x, 45, 22, base - 45, INK);
      rect(cx + x + 1, 62, 20, base - 64, '#fff0cc');
      rect(cx + x + 17, 62, 4, base - 64, '#dcc08a');
      // câu đối đỏ chữ vàng
      rect(cx + x + 5, 66, 11, 36, INK);
      rect(cx + x + 6, 67, 9, 34, '#c8382f');
      for (let y = 70; y < 98; y += 7) {
        rect(cx + x + 8, y, 5, 1, '#ffd34d');
        rect(cx + x + 10, y - 1, 1, 5, '#ffd34d');
        rect(cx + x + 8, y + 3, 5, 1, '#ffd34d');
      }
      rect(cx + x - 2, base - 9, 26, 9, INK);
      rect(cx + x - 1, base - 8, 24, 7, '#a9b6ab');
      rect(cx + x - 1, base - 8, 24, 2, '#d5ddd5');
    }
    // vòm
    const arch = (r: number, x: number, y: number) => Math.abs(x) <= r && (y >= 83 || Math.hypot(x, y - 83) <= r);
    for (let y = 62; y < base; y++)
      for (let x = -19; x <= 19; x++) {
        if (arch(16, x, y)) {
          const sky = v.sky[Math.min(v.sky.length - 1, Math.floor(((y - 66) / 28) * v.sky.length))]!;
          const hill = 91 - 3 * Math.sin((x + 9) / 6);
          dot(cx + x, y, y < hill ? sky : y < 95 ? v.hill : y < 108 ? (noise(x, y) > 0.86 ? v.glint : v.water) : y === 108 ? '#7a3b2a' : '#d98a63');
        } else if (arch(18, x, y)) dot(cx + x, y, arch(17, x, y) ? INK : '#c9654a');
      }
    disc(cx + 5, 76, 4, 4, v.orb);
    for (let i = -3; i <= 3; i++) rect(cx + 5 - (3 - Math.abs(i)), 99 + i, (3 - Math.abs(i)) * 2, 1, v.glint);
    if (id === 'lake_moon') for (const [x, y] of [[-9, 74], [-4, 70], [-11, 81], [-2, 79]] as const) dot(cx + x, y, '#ffffff');
    // hai lớp mái
    roof(cx, 36, 50, 11);
    roof(cx, 18, 26, 10);
    rect(cx - 3, 15, 6, 4, INK);
    rect(cx - 2, 16, 4, 2, '#ffd34d');
    // hoành phi để Renderer ghi tên hồ
    rect(cx - 33, 48, 66, 13, INK);
    rect(cx - 32, 49, 64, 11, '#ffd34d');
    rect(cx - 31, 50, 62, 9, '#a62f28');
    // đèn lồng và cờ hội
    for (const k of [-1, 1]) {
      rect(cx + k * 46, 46, 1, 6, INK);
      disc(cx + k * 46, 57, 5, 5.5, INK);
      disc(cx + k * 46, 57, 4, 4.5, '#e2473f');
      rect(cx + k * 46 - 1, 53, 2, 9, '#ffb36b');
      rect(cx + k * 46, 63, 1, 4, '#ffd34d');
      for (let y = 0; y < 14; y++) rect(k < 0 ? cx - 53 - (7 - Math.abs(y - 7)) : cx + 54, 84 + y, 7 - Math.abs(y - 7), 1, y < 5 ? '#ffd34d' : y < 10 ? v.flag : '#e2473f');
      rect(cx + k * 53, 78, 1, 36, INK);
    }
  }

  function drawBoard(cx: number): void {
    for (const x of [-16, 12]) {
      rect(cx + x, 88, 5, 36, INK);
      rect(cx + x + 1, 88, 3, 35, '#a86c3b');
    }
    rect(cx - 18, 92, 36, 24, INK);
    rect(cx - 17, 93, 34, 22, '#d39a5c');
    for (const [x, y, c] of [[-14, 96, '#fff4e0'], [-3, 95, '#ffe95c'], [7, 97, '#fff4e0']] as const) {
      rect(cx + x, y, 8, 14, '#7c4e2c');
      rect(cx + x, y, 7, 13, c);
      for (let l = 0; l < 3; l++) rect(cx + x + 1, y + 4 + l * 3, 5, 1, '#8b939e');
      rect(cx + x + 3, y, 1, 2, '#e2473f');
    }
    roof(cx, 82, 24, 9);
  }
}
