// Nhân vật chibi hiện đại, ghép theo khớp và vẽ lại mỗi khung hình.
import { type G, horizontal, line, mix, oval, shape, vertical } from './brush.ts';

export type Who = 'male' | 'female' | 'angler' | 'vendor' | 'buyer';
const isGirl = (who: Who) => who === 'female' || who === 'vendor';
export interface Motion {
  /** Quãng đường đã đi, để bàn chân bám đúng mặt đất. */
  walked: number;
  /** 0 là đứng yên, 1 là đang đi. */
  stride: number;
  /** -1 là quay trái, 1 là quay phải; giá trị ở giữa là đang xoay người. */
  turn: number;
  /** Giây. */
  time: number;
  /** Đang câu: phao cách bàn chân bao xa về phía trước và xuống dưới. */
  float?: { x: number; y: number } | null;
}

interface Style {
  skin: string; skinShade: string; hair: string; hairDark: string; hairLight: string; iris: string;
  top: string; topShade: string; trim: string; leg: string; legFar: string; shoe: string; sole: string;
  hat?: string; hatShade?: string; apron?: string;
}
const STYLES: Record<Who, Style> = {
  male: {
    skin: '#ffdcc2', skinShade: '#f3b998', hair: '#4a3440', hairDark: '#33222e', hairLight: '#7d5a63', iris: '#4b6fa8',
    top: '#35b8a6', topShade: '#22907f', trim: '#f6fffb', leg: '#3c4a73', legFar: '#2b3658', shoe: '#ffffff', sole: '#ff7d5c',
  },
  female: {
    skin: '#ffe0cb', skinShade: '#f5bda2', hair: '#a4573f', hairDark: '#7c3c2e', hairLight: '#dd8f6a', iris: '#7a5bb0',
    top: '#ffc94d', topShade: '#eba42e', trim: '#fffaf0', leg: '#ffe0cb', legFar: '#efb89c', shoe: '#ffffff', sole: '#8f7be8',
  },
  angler: {
    skin: '#f6cba6', skinShade: '#dfa67e', hair: '#d9dde6', hairDark: '#aab1c2', hairLight: '#ffffff', iris: '#5b6b52',
    top: '#5f8fb8', topShade: '#43709a', trim: '#eef4f8', leg: '#6d6a5a', legFar: '#535044', shoe: '#7a5a48', sole: '#4a362c', hat: '#e9c46a', hatShade: '#c99a3c', apron: '#e2703a',
  },
  vendor: {
    skin: '#ffdcc2', skinShade: '#f3b998', hair: '#3a2c3c', hairDark: '#281e2a', hairLight: '#6d5470', iris: '#8a5a3c',
    top: '#ff8fae', topShade: '#e36a8e', trim: '#ffffff', leg: '#ffdcc2', legFar: '#ecb594', shoe: '#ffffff', sole: '#ff8c6b', hat: '#ffffff', hatShade: '#e6dfe6', apron: '#ffffff',
  },
  buyer: {
    skin: '#f3c39c', skinShade: '#d99c74', hair: '#3b2a26', hairDark: '#281b18', hairLight: '#6b4b41', iris: '#4a4036',
    top: '#ffffff', topShade: '#cfd7e4', trim: '#e9eef6', leg: '#3f5a8a', legFar: '#2e446c', shoe: '#3a4252', sole: '#232936', hat: '#2f9e8f', hatShade: '#207a6e', apron: '#3f78c9',
  },
};

/** Độ dài một chu kỳ hai bước. */
const CYCLE = 74;
const HIP = 33;
const THIGH = 16;
const SHIN = 16;

/** Bàn chân: nửa chu kỳ bám đất và lùi đều, nửa còn lại nhấc lên đưa ra trước. */
function foot(phase: number): { x: number; y: number; tilt: number } {
  const p = phase - Math.floor(phase);
  const reach = CYCLE / 4;
  if (p < 0.5) return { x: mix(reach, -reach, p * 2), y: 0, tilt: p > 0.36 ? (p - 0.36) * 3.2 : p < 0.08 ? (p - 0.08) * 3 : 0 };
  const t = (p - 0.5) * 2;
  const ease = t * t * (3 - 2 * t);
  return { x: mix(-reach, reach, ease), y: -Math.sin(t * Math.PI) * 9, tilt: mix(0.45, -0.24, ease) };
}

/** Đầu gối theo hai độ dài xương, luôn gập ra trước. */
function knee(hx: number, hy: number, fx: number, fy: number): [number, number] {
  const d = Math.min(Math.hypot(fx - hx, fy - hy), THIGH + SHIN - 0.01);
  const along = (THIGH ** 2 - SHIN ** 2 + d * d) / (2 * d);
  const out = Math.sqrt(Math.max(0, THIGH ** 2 - along ** 2));
  const [ux, uy] = [(fx - hx) / d, (fy - hy) / d];
  return [hx + ux * along + uy * out, hy + uy * along - ux * out];
}

function limb(g: G, color: string, width: number, a: [number, number], b: [number, number], c: [number, number]): void {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(...a);
  g.quadraticCurveTo(b[0] * 1.5 - (a[0] + c[0]) * 0.25, b[1] * 1.5 - (a[1] + c[1]) * 0.25, ...c);
  g.stroke();
}

function shoe(g: G, s: Style, x: number, y: number, tilt: number, far: boolean): void {
  g.save();
  g.translate(x, y - 4);
  g.rotate(tilt);
  shape(g, 'M-6 -4 C-6 -7 1 -7 2 -5 C5 -3.5 10 -3 10.5 1 L10.5 2.5 L-6.5 2.5 Z', far ? '#d9dfec' : s.shoe);
  shape(g, 'M-6.8 1.6 L10.8 1.6 C11 4 10 4.4 9 4.4 L-5.4 4.4 C-6.8 4.4 -7 3 -6.8 1.6 Z', s.sole);
  line(g, s.sole, 1.1, [0.5, -3.6], [3, -1.6]);
  g.restore();
}

export function drawCharacter(g: G, who: Who, x: number, y: number, scale: number, m: Motion): void {
  const s = STYLES[who];
  const phase = m.walked / CYCLE;
  const w = m.stride;
  const swing = Math.sin(phase * Math.PI * 2) * w;
  const breath = Math.sin(m.time * 2.1) * (1 - w);
  // trọng tâm lên cao nhất khi hai chân chụm, thấp nhất khi sải
  const bob = (Math.cos(phase * Math.PI * 4) * 1.7 - 0.6) * w + breath * 0.5;
  const lean = 0.055 * w;

  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  oval(g, 0, 0, 23 - bob * 0.4, 5.5, 'rgba(38, 44, 84, 0.22)');
  g.scale(Math.abs(m.turn) < 0.12 ? 0.12 * Math.sign(m.turn || 1) : m.turn, 1);

  const near = foot(phase);
  const far = foot(phase + 0.5);
  const hipY = -HIP + 1.2 * w - bob;
  const place = (f: { x: number; y: number; tilt: number }, restX: number) => ({ x: mix(restX, f.x, w), y: f.y * w, tilt: f.tilt * w });
  const drawLeg = (f: { x: number; y: number; tilt: number }, hx: number, isFar: boolean) => {
    const ankle: [number, number] = [f.x - 1, f.y - 7];
    const k = knee(hx, hipY, ...ankle);
    const color = isFar ? s.legFar : s.leg;
    limb(g, color, isGirl(who) ? 8 : 11, [hx, hipY], k, ankle);
    if (isGirl(who)) line(g, isFar ? '#dfe3ee' : '#ffffff', 8.4, [mix(ankle[0], k[0], 0.42), mix(ankle[1], k[1], 0.42)], ankle);
    else line(g, isFar ? 'rgba(20, 24, 48, 0.42)' : 'rgba(20, 24, 48, 0.24)', 11, [ankle[0], ankle[1] - 0.5], ankle);
    shoe(g, s, f.x, f.y, f.tilt, isFar);
  };
  const shoulderY = hipY - 25 - breath * 0.6;
  const drawArm = (side: 1 | -1, isFar: boolean) => {
    const holding = !!m.float && !isFar;
    const a = holding ? 1.02 + Math.sin(m.time * 1.4) * 0.03 : side * swing * 0.85 + (isFar ? -0.12 : 0.14) * (1 - w) + 0.05;
    const sx = isFar ? 6 : -6;
    const bend = 0.22 + w * (0.3 + Math.max(0, side * swing) * 0.4);
    const e: [number, number] = [sx + Math.sin(a) * 11, shoulderY + 3 + Math.cos(a) * 11];
    const h: [number, number] = [e[0] + Math.sin(a + bend) * 11, e[1] + Math.cos(a + bend) * 11];
    const [ux, uy] = [Math.sin(a + bend), Math.cos(a + bend)];
    oval(g, h[0] + ux * 5.4, h[1] + uy * 5.4, 4.3, 4.8, isFar ? s.skinShade : s.skin, -(a + bend));
    // viền sẫm mỏng tách cánh tay gần khỏi thân áo
    if (!isFar) limb(g, s.topShade, 11.4, [sx, shoulderY + 3], e, h);
    limb(g, isFar ? s.topShade : s.top, 9.2, [sx, shoulderY + 3], e, h);
    g.save();
    g.lineCap = 'butt';
    g.strokeStyle = isFar ? '#cfe6e2' : s.trim;
    g.lineWidth = 9.4;
    g.beginPath();
    g.moveTo(h[0] + ux * 1.6, h[1] + uy * 1.6);
    g.lineTo(h[0] + ux * 4.2, h[1] + uy * 4.2);
    g.stroke();
    g.restore();
    if (m.float && holding) {
      const fx = m.float.x;
      const fy = m.float.y + Math.sin(m.time * 2) * 1.6;
      const [rx, ry] = [h[0] + ux * 5, h[1] + uy * 5];
      const tip: [number, number] = [rx + 62, ry - 46 + Math.sin(m.time * 1.4) * 1.5];
      line(g, '#5a4a6b', 3.4, [rx - 9, ry + 6], [rx + 6, ry - 4]);
      line(g, '#ff8c6b', 1.8, [rx + 6, ry - 4], [rx + 36, ry - 26], tip);
      g.strokeStyle = 'rgba(255,255,255,0.9)';
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(...tip);
      g.quadraticCurveTo((tip[0] + fx) / 2 + 6, (tip[1] + fy) / 2 + 14, fx, fy);
      g.stroke();
      oval(g, fx, fy + 2, 8 + Math.sin(m.time * 2) * 1.5, 2, 'rgba(255,255,255,0.4)');
      oval(g, fx, fy, 3, 3.6, '#ffffff');
      oval(g, fx, fy - 1.6, 3, 2.2, '#ff5a4a');
    }
  };

  g.save();
  g.rotate(lean);
  if (isGirl(who)) hairBack(g, s, hipY - 26, m, w, swing);
  g.restore();

  drawArm(1, true);
  drawLeg(place(far, 8), 4, true);
  drawLeg(place(near, -5), -4, false);

  g.save();
  g.translate(0, hipY);
  g.rotate(lean + swing * 0.02);
  drawBody(g, who, s, swing);
  g.restore();

  g.save();
  g.translate(lean * 40, shoulderY + 1);
  g.rotate(lean * 0.4 + Math.sin(m.time * 0.9) * 0.02 * (1 - w) + Math.cos(phase * Math.PI * 4) * 0.012 * w);
  drawHead(g, who, s, m, w, swing);
  g.restore();

  drawArm(-1, false);
  g.restore();
}

function drawBody(g: G, who: Who, s: Style, swing: number): void {
  const cloth = horizontal(g, -15, 15, [[0, s.topShade], [0.35, s.top], [1, s.top]]);
  if (isGirl(who)) {
    const k = swing * 2.4;
    shape(g, `M-9 -9 L10 -9 C13 -3 ${16 + k} 4 ${17 + k} 9 C6 12 -6 12 ${-16 + k} 9 C-14 3 -11 -4 -9 -9 Z`, vertical(g, -9, 11, [[0, '#7f8fe0'], [1, '#6171c9']]));
    for (const p of [-6, 1, 8]) line(g, 'rgba(56, 66, 140, 0.35)', 1.1, [p * 0.8, -5], [p * 1.35 + k, 9.6]);
    shape(g, 'M-11 -25 C-6 -29 7 -29 11 -25 C13 -18 12.5 -10 11.5 -5 C4 -3 -5 -3 -11.5 -5 C-13 -11 -13 -19 -11 -25 Z', cloth);
    oval(g, 3, -15, 3, 2.8, s.trim);
    oval(g, 3, -15, 1.3, 1.2, '#ff8c6b');
  } else {
    shape(g, 'M-12 -25 C-6 -29 7 -29 12 -25 C14 -16 14 -4 13 3 C5 5 -6 5 -13 3 C-14 -5 -14 -17 -12 -25 Z', cloth);
    if (who === 'male') box3(g, s);
  }
  if (s.apron) {
    shape(g, 'M-3 -22 L9 -22 L12 0 L-6 0 Z', s.apron);
    line(g, s.apron, 1.8, [-3, -21], [-6, -27]);
    line(g, s.apron, 1.8, [9, -21], [10, -27]);
    shape(g, 'M0 -10 L8 -10 L8 -4 L0 -4 Z', 'rgba(30, 40, 80, 0.16)');
  }
}
/** Túi trước, dây rút và gấu áo hoodie. */
function box3(g: G, s: Style): void {
  shape(g, 'M-5 -9 L9 -9 L12 -1 L-7 -1 Z', 'rgba(16, 90, 82, 0.28)');
  shape(g, 'M-13.2 0 C-5 2.4 6 2.4 13.2 0 L13 4 C5 6 -6 6 -13 4 Z', s.topShade);
  line(g, s.trim, 1.3, [0, -24], [-0.5, -16]);
  line(g, s.trim, 1.3, [6, -24], [6.4, -17]);
}

function hairBack(g: G, s: Style, y: number, m: Motion, w: number, swing: number): void {
  // đuôi tóc trễ nhịp so với đầu
  const lag = -7 * w + Math.sin(m.walked / CYCLE * Math.PI * 4 - 0.9) * 3 * w + Math.sin(m.time * 1.3) * 1.2 * (1 - w) - swing;
  const grad = vertical(g, y - 44, y + 14, [[0, s.hair], [1, s.hairDark]]);
  shape(g, `M-18 ${y - 40} C-40 ${y - 42} ${-42 + lag} ${y - 14} ${-33 + lag * 1.5} ${y + 10} C${-28 + lag * 1.4} ${y + 6} ${-22 + lag} ${y - 2} -19 ${y - 18} Z`, grad);
  line(g, s.hairLight, 1.8, [-27, y - 32], [-32 + lag * 0.5, y - 18], [-32 + lag, y - 4]);
}

function drawHead(g: G, who: Who, s: Style, m: Motion, w: number, swing: number): void {
  // gốc tọa độ ở cổ; mặt nhìn chếch về phía trước
  const sway = -1.6 * w + Math.sin((m.walked / CYCLE) * Math.PI * 4 - 0.7) * 1.1 * w + swing * 0.3;
  line(g, s.skinShade, 9, [0, 2], [0, -5]);
  const hair = vertical(g, -66, -8, [[0, s.hairLight], [0.28, s.hair], [1, s.hairDark]]);
  if (!isGirl(who)) shape(g, `M-26 -30 C-31 -54 -14 -68 4 -66 C24 -66 32 -50 28 -32 L24 -14 L-20 -10 C-25 -14 -27 -22 -26 -30 Z`, hair);
  else shape(g, `M-26 -32 C-31 -55 -14 -68 4 -66 C25 -66 32 -50 28 -32 L27 -16 L-22 -9 C-26 -14 -27 -24 -26 -32 Z`, hair);

  // mặt
  shape(g, 'M-18 -36 C-19 -20 -14 -7 2 -4 C14 -3 25 -11 26 -24 C27 -36 25 -48 6 -50 C-10 -50 -18 -46 -18 -36 Z', horizontal(g, -20, 26, [[0, s.skinShade], [0.3, s.skin], [1, s.skin]]));
  oval(g, -17, -25, 4.6, 5.6, s.skin);
  oval(g, -16.6, -24.6, 2.3, 3.2, s.skinShade);
  oval(g, -4, -14.5, 4.6, 2.6, 'rgba(255, 120, 110, 0.38)');
  oval(g, 21, -14.5, 3.4, 2.4, 'rgba(255, 120, 110, 0.38)');

  // mắt: chớp khoảng 3,6 giây một lần
  const t = m.time % 3.6;
  const open = t < 0.16 ? Math.abs(t - 0.08) / 0.08 : 1;
  for (const [ex, rx] of [[2, 4.9], [18, 4.1]] as const) {
    const ry = 6.8 * open;
    if (open < 0.25) line(g, '#3a2530', 1.8, [ex - rx, -23], [ex, -21.8], [ex + rx, -23]);
    else {
      oval(g, ex, -24, rx, ry, '#ffffff');
      oval(g, ex + 0.7, -23.6, rx * 0.84, ry * 0.9, vertical(g, -31, -17, [[0, '#2c2033'], [0.55, s.iris], [1, '#c4d8ff']]));
      oval(g, ex + 0.9, -23.6, rx * 0.4, ry * 0.46, '#21182a');
      oval(g, ex - 0.9, -26.6 , 1.7, 2 * open, '#ffffff');
      oval(g, ex + 2.3, -20.6, 0.9, 1 * open, 'rgba(255,255,255,0.85)');
      g.strokeStyle = '#3a2530';
      g.lineWidth = 2;
      g.lineCap = 'round';
      g.beginPath();
      g.ellipse(ex, -23.4, rx + 0.3, ry + 0.6, 0, Math.PI * 1.08, Math.PI * 1.92);
      g.stroke();
      const out = ex < 10 ? -1 : 1;
      if (isGirl(who)) line(g, '#3a2530', 1.4, [ex + out * rx, -25.8], [ex + out * (rx + 2.6), -28.2]);
    }
    line(g, s.hairDark, 1.5, [ex - 4, -34.6], [ex, -36], [ex + 4, -35]);
  }
  oval(g, 12.4, -17.4, 1.1, 0.8, s.skinShade);
  g.strokeStyle = '#a34a4a';
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(11, -13.6, 4, 0.2, Math.PI - 0.35);
  g.stroke();

  // tóc mái, đung đưa nhẹ theo bước
  const k = sway;
  if (!isGirl(who)) {
    shape(g, `M-26 -28 C-32 -56 -12 -70 6 -67 C27 -66 32 -50 28 -32 C27 -36 25 -39 22 -42 C22 -38 ${20 + k} -35 ${17 + k} -33 C17 -37 15 -41 12 -43 C11 -38 ${7 + k} -34 ${2 + k} -31 C4 -36 3 -41 1 -43 C-3 -36 ${-9 + k} -31 -15 -30 C-15 -24 -17 -20 -20 -16 C-23 -19 -25 -23 -26 -28 Z`, hair);
    shape(g, `M-2 -66 C2 -73 ${10 + k} -74 ${14 + k} -71 C10 -70 9 -68 9 -65 Z`, s.hair);
  } else {
    shape(g, `M-26 -30 C-32 -57 -12 -70 6 -67 C27 -66 33 -49 28 -28 C${28 + k} -20 ${27 + k} -16 ${25 + k} -12 C25 -22 25 -34 21 -41 C16 -36 ${6 + k} -33 ${-4 + k} -33 C0 -36 2 -39 3 -42 C-3 -35 -10 -32 -15 -31 C-15 -23 ${-16 + k} -14 ${-20 + k} -6 C-25 -12 -26 -21 -26 -30 Z`, hair);
    oval(g, -22, -39, 5, 5, '#ff8c6b');
    oval(g, -22, -39, 2.2, 2.2, '#ffd9c9');
  }
  if (who === 'angler') shape(g, 'M2 -9 C6 -13 16 -13 20 -9 C22 -2 16 5 10 5 C3 5 0 -3 2 -9 Z', '#eef1f6');
  if (s.hat) {
    if (who === 'angler') {
      shape(g, 'M-38 -40 C-30 -52 36 -54 42 -40 C28 -33 -24 -32 -38 -40 Z', s.hatShade!);
      shape(g, 'M-24 -45 C-22 -78 28 -80 30 -46 C14 -40 -10 -40 -24 -45 Z', vertical(g, -76, -40, [[0, '#f8df98'], [1, s.hat]]));
      shape(g, 'M-24 -50 C-10 -45 16 -45 30 -51 L30 -45 C16 -39 -10 -39 -24 -44 Z', '#b0533a');
    } else {
      shape(g, 'M-27 -43 C-28 -74 30 -78 30 -44 C14 -50 -10 -50 -27 -43 Z', vertical(g, -72, -42, [[0, s.hat], [1, s.hatShade!]]));
      shape(g, 'M10 -49 C24 -52 44 -48 47 -41 C36 -43 24 -43 12 -42 Z', s.hatShade!);
    }
    return;
  }
  // vệt sáng trên tóc
  g.save();
  g.globalAlpha = 0.5;
  shape(g, 'M-16 -53 C-8 -62 10 -63 19 -56 C10 -59 -6 -58 -16 -53 Z', '#ffe9dc');
  g.restore();
}
