// Nhân vật chibi nét mịn, ghép theo khớp và vẽ lại mỗi khung hình (ADR 0004).
import type { Expression } from '../core/types.ts';
import { box, clamp, type G, horizontal, line, mix, oval, shape, vertical } from './brush.ts';
import { type Cut, type Look, type Style, styleOf } from './looks.ts';

export interface Motion {
  /** Quãng đường đã đi theo cỡ nhân vật, để bàn chân bám đúng mặt đất. */
  walked: number;
  /** 0 là đứng yên, 1 là đang đi. */
  stride: number;
  /** -1 là quay trái, 1 là quay phải; giá trị ở giữa là đang xoay người. */
  turn: number;
  /** Giây. */
  time: number;
  /** Đang câu: dáng cầm cần. */
  rod?: boolean;
  /** Đổi mặt, và đổi dáng khi đứng yên. */
  expression?: Expression;
}

type Face = 'normal' | 'yawn' | 'tired' | 'shock' | 'happy' | 'sad' | 'closed';
const FACES: Record<Expression, Face> = {
  IDLE_NORMAL: 'normal',
  IDLE_YAWN: 'yawn',
  TIRED_HUNGRY: 'tired',
  BITE_SHOCK: 'shock',
  CATCH_HAPPY: 'happy',
  CATCH_FAIL: 'sad',
  RESTING_TREE: 'closed',
};
const faceOf = (m: Motion): Face => FACES[m.expression ?? 'IDLE_NORMAL'];

/** Độ dài một chu kỳ hai bước. */
const CYCLE = 74;
const HIP = 33;
/** Ngồi thì hông và đầu thấp xuống chừng này. */
export const SIT_DROP = 23;
/** `|turn|` dưới mức này thì người đang quay mặt ra trước, giữa hai dáng nghiêng. */
const FRONT = 0.35;

/** Bàn chân: nửa chu kỳ bám đất và lùi đều, nửa còn lại nhấc lên đưa ra trước. */
function foot(phase: number): { x: number; y: number; tilt: number } {
  const p = phase - Math.floor(phase);
  const reach = CYCLE / 4;
  if (p < 0.5) return { x: mix(reach, -reach, p * 2), y: 0, tilt: p > 0.36 ? (p - 0.36) * 3.2 : p < 0.08 ? (p - 0.08) * 3 : 0 };
  const t = (p - 0.5) * 2;
  const ease = t * t * (3 - 2 * t);
  return { x: mix(-reach, reach, ease), y: -Math.sin(t * Math.PI) * 9, tilt: mix(0.45, -0.24, ease) };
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

/** Vị trí hai bàn chân so với giữa thân, theo quãng đã đi và độ sải (0 là đứng). */
export function legsAt(walked: number, stride: number): { near: ReturnType<typeof foot>; far: ReturnType<typeof foot> } {
  const place = (phase: number, rest: number) => {
    const f = foot(phase);
    return { x: mix(rest, f.x, stride), y: f.y * stride, tilt: f.tilt * stride };
  };
  return { near: place(walked / CYCLE, -5), far: place(walked / CYCLE + 0.5, 8) };
}

/** Cần từ bàn tay `h` theo hướng `u`; trả đầu cần. */
function drawRod(g: G, h: [number, number], [ux, uy]: [number, number], time: number): [number, number] {
  const [rx, ry] = [h[0] + ux * 5, h[1] + uy * 5];
  const tip: [number, number] = [rx + 62, ry - 46 + Math.sin(time * 1.4) * 1.5];
  line(g, '#5a4a6b', 3.4, [rx - 9, ry + 6], [rx + 6, ry - 4]);
  line(g, '#ff8c6b', 1.8, [rx + 6, ry - 4], [rx + 36, ry - 26], tip);
  return tip;
}

/** Vẽ người với bàn chân đặt tại (x, y). Đang cầm cần thì trả đầu cần theo tọa độ khung, để buộc dây. */
export function drawCharacter(g: G, look: Look, { x, y, scale }: { x: number; y: number; scale: number }, m: Motion): { x: number; y: number } | null {
  const s = styleOf(look);
  const phase = m.walked / CYCLE;
  const w = m.stride;
  const swing = Math.sin(phase * Math.PI * 2) * w;
  const breath = Math.sin(m.time * 2.1) * (1 - w);
  // trọng tâm lên cao nhất khi hai chân chụm, thấp nhất khi sải
  const bob = (Math.cos(phase * Math.PI * 4) * 1.7 - 0.6) * w + breath * 0.5;
  const face = faceOf(m);
  // rũ vai chỉ khi đứng: đang đi thì giữ dáng đi, chỉ mặt đổi
  const droop = face === 'tired' || face === 'sad' ? 1 - w : 0;
  const back = face === 'shock' ? 1 : 0;
  // nhún là hạ người rồi đứng lại, không nhấc cao hơn dáng đứng nên không đè lên tên
  const crouch = face === 'happy' ? (1 - Math.abs(Math.sin(m.time * 9))) * 5 : 0;
  const sitting = face === 'closed' && !w;
  const lean = 0.055 * w + 0.13 * droop - 0.14 * back - (sitting ? 0.1 : 0);

  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  oval(g, sitting ? 6 : 0, 0, (sitting ? 31 : 23) - bob * 0.4, 5.5, 'rgba(38, 44, 84, 0.22)');
  // chỉ lật, không co ngang: giữa chừng thì vẽ dáng chính diện
  g.scale(m.turn < 0 ? -1 : 1, 1);
  if (Math.abs(m.turn) < FRONT) {
    drawFront(g, s, m);
    g.restore();
    return null;
  }
  // càng gần chính diện thì mặt, đầu và vai càng dịch về giữa
  const away = 1 - clamp((Math.abs(m.turn) - FRONT) / (1 - FRONT), 0, 1);

  const { near, far } = legsAt(m.walked, w);
  const hipY = -HIP + 1.2 * w - bob + crouch + (sitting ? SIT_DROP : 0);
  const drawLeg = (f: { x: number; y: number; tilt: number }, hx: number, isFar: boolean) => {
    if (sitting) return drawBentLeg(g, s, hx, hipY, isFar);
    const ankle: [number, number] = [f.x - 1, f.y - 7];
    drawShin(g, s, [hx, hipY], ankle, isFar);
    shoe(g, s, f.x, f.y, f.tilt, isFar);
  };
  const shoulderY = hipY - 25 - breath * 0.6 + 3 * droop;
  let tip: [number, number] | null = null;
  const drawArm = (side: 1 | -1, isFar: boolean) => {
    // tay gần đưa ra trước để giữ cần
    const holding = !!m.rod && !isFar;
    const resting = side * swing * 0.85 + (isFar ? -0.12 : 0.14) * (1 - w) + 0.05 + 0.2 * droop;
    // vui thì giơ tay, giật mình thì tay vung ra
    const raised = face === 'happy' ? (isFar ? 2 : -2.3) : face === 'shock' ? (isFar ? 0.9 : -0.9) : resting;
    // ngồi thì tay gác lên gối
    const a = sitting ? 0.62 : holding ? 1.02 + Math.sin(m.time * 1.4) * 0.03 : raised;
    const sx = (isFar ? 1 : -1) * (6 + 5 * away);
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
    if (holding) tip = drawRod(g, h, [ux, uy], m.time);
  };

  g.save();
  g.rotate(lean);
  if (s.girl) hairBack(g, s, hipY - 26, m, w, swing);
  g.restore();

  drawArm(1, true);
  drawLeg(far, 4, true);
  drawLeg(near, -4, false);

  g.save();
  g.translate(0, hipY);
  g.rotate(lean + swing * 0.02);
  drawBody(g, s, swing, -3 * away);
  g.restore();

  g.save();
  g.translate(lean * 40 - 4 * away, shoulderY + 1 + 3 * droop);
  g.rotate(lean * 0.4 + 0.1 * droop + Math.sin(m.time * 0.9) * 0.02 * (1 - w) + Math.cos(phase * Math.PI * 4) * 0.012 * w);
  drawHead(g, look, s, m, w, swing, -4 * away);
  g.restore();

  drawArm(-1, false);
  if (sitting) drawLeaves(g, m.time);
  g.restore();
  // TypeScript không thấy phép gán trong `drawArm`
  const end = tip as [number, number] | null;
  return end && { x: x + (m.turn < 0 ? -end[0] : end[0]) * scale, y: y + end[1] * scale };
}

/** Chân co khi ngồi: đùi hướng ra trước, gối nhô lên, bàn chân đặt trên đất. */
function drawBentLeg(g: G, s: Style, hx: number, hipY: number, isFar: boolean): void {
  const color = isFar ? s.legFar : s.leg;
  const width = s.girl ? 8.5 : 11;
  const [knee, ankle]: [number, number][] = isFar ? [[19, -22], [25, -7]] : [[13, -20], [17, -6]];
  line(g, color, width, [hx, hipY], knee!, ankle!);
  if (s.girl) line(g, isFar ? '#dfe3ee' : '#ffffff', 8.4, [mix(ankle![0], knee![0], 0.3), mix(ankle![1], knee![1], 0.3)], ankle!);
  shoe(g, s, ankle![0] + 2, 0, 0, isFar);
}

/** Lá rơi quanh người đang ngồi dưới gốc cây. */
function drawLeaves(g: G, time: number): void {
  for (const [x, start, color] of [[-26, 0, '#8fd16a'], [24, 0.45, '#ffd06b'], [44, 0.75, '#6fbf5a']] as const) {
    const t = (time * 0.22 + start) % 1;
    g.globalAlpha = Math.min(1, (1 - t) * 5, t * 8);
    oval(g, x + Math.sin(t * 9 + start * 6) * 8, mix(-96, -3, t), 4.2, 2.1, color, Math.sin(t * 11) * 0.9);
  }
  g.globalAlpha = 1;
}

/** Chân là một đoạn thẳng từ hông tới cổ chân, kèm tất hoặc gấu quần. */
function drawShin(g: G, s: Style, hip: [number, number], ankle: [number, number], isFar: boolean): void {
  line(g, isFar ? s.legFar : s.leg, s.girl ? 8 : 11, hip, ankle);
  if (s.girl) line(g, isFar ? '#dfe3ee' : '#ffffff', 8.4, [mix(ankle[0], hip[0], 0.22), mix(ankle[1], hip[1], 0.22)], ankle);
  else line(g, isFar ? 'rgba(20, 24, 48, 0.42)' : 'rgba(20, 24, 48, 0.24)', 11, [ankle[0], ankle[1] - 0.5], ankle);
}

/** Dáng quay mặt ra trước, chỉ thấy trong lúc đổi hướng nên không vẽ mũ của NPC. */
function drawFront(g: G, s: Style, m: Motion): void {
  const { near, far } = legsAt(m.walked, m.stride);
  const hipY = -HIP + 1.2 * m.stride;
  const shoulderY = hipY - 25;
  if (s.girl) {
    // đuôi tóc ló ra sau đầu, cùng bên với dáng nghiêng
    shape(g, `M-16 ${shoulderY - 37} C-37 ${shoulderY - 36} -38 ${shoulderY - 8} -29 ${shoulderY + 12} C-24 ${shoulderY + 6} -18 ${shoulderY - 2} -17 ${shoulderY - 18} Z`, s.hairDark);
  }
  for (const [f, x] of [[near, -6], [far, 6]] as const) {
    drawShin(g, s, [x * 0.8, hipY], [x, f.y - 7], false);
    oval(g, x, f.y - 4, 6.6, 4.6, s.shoe);
    box(g, x - 6.6, f.y - 2.6, 13.2, 2.8, 1.4, s.sole);
  }
  g.save();
  g.translate(0, hipY);
  drawBody(g, s, 0, -3);
  g.restore();
  for (const side of [-1, 1] as const) {
    const top: [number, number] = [side * 11, shoulderY + 4];
    const hand: [number, number] = [side * 16, shoulderY + 24 + side * Math.sin((m.walked / CYCLE) * Math.PI * 2) * m.stride * 2];
    oval(g, side * 16.6, hand[1] + 4, 4.3, 4.8, s.skin);
    line(g, s.topShade, 10.6, top, hand);
    line(g, s.top, 8.6, top, hand);
  }
  g.save();
  g.translate(0, shoulderY + 1);
  drawFrontHead(g, s, m.time, faceOf(m));
  g.restore();
}

function drawFrontHead(g: G, s: Style, time: number, face: Face): void {
  line(g, s.skinShade, 9, [0, 2], [0, -5]);
  const hair = vertical(g, -66, -8, [[0, s.hairLight], [0.28, s.hair], [1, s.hairDark]]);
  const low = s.girl ? -14 : -12;
  shape(g, `M-27 -32 C-30 -56 -14 -68 0 -68 C14 -68 30 -56 27 -32 L24 ${low} L-24 ${low} Z`, hair);
  for (const side of [-1, 1]) oval(g, side * 21.5, -25, 4.2, 5.4, s.skin);
  shape(g, 'M-22 -32 C-22 -15 -12 -4 0 -4 C12 -4 22 -15 22 -32 C22 -46 12 -50 0 -50 C-12 -50 -22 -46 -22 -32 Z', s.skin);
  for (const side of [-1, 1]) oval(g, side * 14, -14.5, 4, 2.5, 'rgba(255, 120, 110, 0.38)');
  drawEye(g, s, -9, 4.6, -1, time, face);
  drawEye(g, s, 9, 4.6, 1, time, face);
  drawMouth(g, s, 0, face);
  shape(g, 'M-27 -30 C-31 -56 -13 -69 0 -68 C13 -69 31 -56 27 -30 C24 -34 22 -38 20 -41 C17 -36 12 -33 7 -32 C9 -36 9 -39 8 -42 C3 -35 -5 -31 -13 -31 C-13 -34 -13 -37 -14 -40 C-18 -36 -23 -31 -27 -30 Z', hair);
  if (s.girl) {
    oval(g, -23, -39, 5, 5, s.tie ?? '#ff8c6b');
    oval(g, -23, -39, 2.2, 2.2, '#ffd9c9');
  }
  if (s.hat) {
    // mũ lưỡi trai nhìn thẳng; nón của Lão Ngư chưa cần, vì Lão Ngư luôn quay nghiêng
    shape(g, 'M-28.5 -42 C-30 -76 30 -76 28.5 -42 C15 -49 -15 -49 -28.5 -42 Z', vertical(g, -72, -42, [[0, s.hat], [1, s.hatShade!]]));
    shape(g, 'M-23 -45 C-13 -52 13 -52 23 -45 C25 -38 13 -36 0 -36 C-13 -36 -25 -38 -23 -45 Z', s.hatShade!);
    return;
  }
  g.save();
  g.globalAlpha = 0.5;
  shape(g, 'M-17 -54 C-9 -63 9 -63 17 -54 C8 -59 -8 -59 -17 -54 Z', '#ffe9dc');
  g.restore();
}

/** Một mắt và lông mày; `out` là phía đuôi mắt. Chớp khoảng 3,6 giây một lần, mệt thì chớp chậm. */
function drawEye(g: G, s: Style, ex: number, rx: number, out: -1 | 1, time: number, face: Face): void {
  const [every, blink] = face === 'tired' ? [3, 0.5] : [3.6, 0.16];
  const t = time % every;
  const open = face === 'shock' || t >= blink ? 1 : Math.abs(t - blink / 2) / (blink / 2);
  if (face === 'happy') line(g, '#3a2530', 2.2, [ex - rx, -21.5], [ex, -26.5], [ex + rx, -21.5]);
  else if (face === 'closed' || face === 'yawn') line(g, '#3a2530', 2, [ex - rx, -24], [ex, -21], [ex + rx, -24]);
  else if (open < 0.25) line(g, '#3a2530', 1.8, [ex - rx, -23], [ex, -21.8], [ex + rx, -23]);
  else {
    // mệt thì mí sụp còn nửa mắt, giật mình thì mở to con ngươi nhỏ lại
    const [cy, tall, pupil] = face === 'tired' ? [-21.6, 3.6, 0.45] : face === 'shock' ? [-24.4, 8.2, 0.24] : [-24, 6.8, 0.4];
    const ry = tall * open;
    oval(g, ex, cy, rx, ry, '#ffffff');
    if (face !== 'shock') oval(g, ex + 0.7, cy + 0.4, rx * 0.84, ry * 0.9, vertical(g, -31, -17, [[0, '#2c2033'], [0.55, s.iris], [1, '#c4d8ff']]));
    oval(g, ex + 0.9, cy + 0.4, rx * pupil, ry * (pupil + 0.06), '#21182a');
    oval(g, ex - 0.9, cy - ry * 0.38, 1.7, 2 * open * (tall / 6.8), '#ffffff');
    g.strokeStyle = '#3a2530';
    g.lineCap = 'round';
    g.lineWidth = 2;
    g.beginPath();
    if (face === 'tired') {
      g.moveTo(ex - rx - 0.6, cy - ry + 0.6);
      g.lineTo(ex + rx + 0.6, cy - ry + 0.6);
    } else g.ellipse(ex, cy + 0.6, rx + 0.3, ry + 0.6, 0, Math.PI * 1.08, Math.PI * 1.92);
    g.stroke();
    if (s.girl) line(g, '#3a2530', 1.4, [ex + out * rx, cy - 1.8], [ex + out * (rx + 2.6), cy - 4.2]);
  }
  if (face === 'sad') shape(g, `M${ex + out * 2} -18 C${ex + out * 2 + 4} -13 ${ex + out * 2 + 3} -10 ${ex + out * 2} -10 C${ex + out * 2 - 3} -10 ${ex + out * 2 - 4} -13 ${ex + out * 2} -18 Z`, '#8fd0ff');
  // buồn và mệt thì đầu mày phía trong nhướng lên
  const inner = ex - out * 4;
  const outer = ex + out * 4;
  if (face === 'sad' || face === 'tired') line(g, s.hairDark, 1.6, [inner, -37], [ex, -34.8], [outer, -33.4]);
  else {
    const lift = face === 'shock' ? 4 : face === 'happy' || face === 'yawn' ? 1.5 : 0;
    line(g, s.hairDark, 1.5, [ex - 4, -34.6 - lift], [ex, -36 - lift], [ex + 4, -35 - lift]);
  }
}

/** Mũi và miệng, đặt giữa mặt tại `x`. */
function drawMouth(g: G, s: Style, x: number, face: Face): void {
  oval(g, x + 1.4, -17.4, 1.1, 0.8, s.skinShade);
  if (face === 'yawn') {
    oval(g, x, -11, 3.6, 4.8, '#7a2f3a');
    return oval(g, x, -8.6, 2.4, 1.8, '#ff8a8a');
  }
  if (face === 'shock') return oval(g, x, -11.6, 2.4, 3.2, '#7a2f3a');
  if (face === 'happy') {
    shape(g, `M${x - 5} -14 C${x - 2} -13 ${x + 2} -13 ${x + 5} -14 C${x + 4} -7 ${x - 4} -7 ${x - 5} -14 Z`, '#7a2f3a');
    return oval(g, x, -9.6, 2.4, 1.4, '#ff8a8a');
  }
  if (face === 'tired') return line(g, '#a34a4a', 1.5, [x - 4, -11], [x - 1.5, -12.4], [x + 1.5, -10.6], [x + 4, -11.8]);
  g.strokeStyle = '#a34a4a';
  g.lineWidth = 1.5;
  g.beginPath();
  if (face === 'sad') g.arc(x, -8.4, 4, Math.PI + 0.45, Math.PI * 2 - 0.45);
  else g.arc(x, -13.6, 4, 0.2, Math.PI - 0.35);
  g.stroke();
}

function drawBody(g: G, s: Style, swing: number, shift: number): void {
  const cloth = horizontal(g, -15, 15, [[0, s.topShade], [0.35, s.top], [1, s.top]]);
  if (s.girl) {
    const k = swing * 2.4;
    const [top, bottom] = s.skirt ?? ['#7f8fe0', '#6171c9'];
    shape(g, `M-9 -9 L10 -9 C13 -3 ${16 + k} 4 ${17 + k} 9 C6 12 -6 12 ${-16 + k} 9 C-14 3 -11 -4 -9 -9 Z`, vertical(g, -9, 11, [[0, top], [1, bottom]]));
    for (const p of [-6, 1, 8]) line(g, 'rgba(56, 66, 140, 0.35)', 1.1, [p * 0.8, -5], [p * 1.35 + k, 9.6]);
    shape(g, 'M-11 -25 C-6 -29 7 -29 11 -25 C13 -18 12.5 -10 11.5 -5 C4 -3 -5 -3 -11.5 -5 C-13 -11 -13 -19 -11 -25 Z', cloth);
  } else shape(g, 'M-12 -25 C-6 -29 7 -29 12 -25 C14 -16 14 -4 13 3 C5 5 -6 5 -13 3 C-14 -5 -14 -17 -12 -25 Z', cloth);
  g.save();
  g.translate(shift, 0);
  if (s.cut) CUTS[s.cut](g, s);
  if (s.apron) {
    shape(g, 'M-3 -22 L9 -22 L12 0 L-6 0 Z', s.apron);
    line(g, s.apron, 1.8, [-3, -21], [-6, -27]);
    line(g, s.apron, 1.8, [9, -21], [10, -27]);
    shape(g, 'M0 -10 L8 -10 L8 -4 L0 -4 Z', 'rgba(30, 40, 80, 0.16)');
  }
  g.restore();
}
/** Chi tiết riêng của từng kiểu áo, vẽ đè lên thân áo trơn. */
const CUTS: Record<Cut, (g: G, s: Style) => void> = {
  // túi trước, dây rút và gấu áo
  hoodie(g, s) {
    shape(g, 'M-5 -9 L9 -9 L12 -1 L-7 -1 Z', 'rgba(16, 90, 82, 0.28)');
    shape(g, 'M-13.2 0 C-5 2.4 6 2.4 13.2 0 L13 4 C5 6 -6 6 -13 4 Z', s.topShade);
    line(g, s.trim, 1.3, [0, -24], [-0.5, -16]);
    line(g, s.trim, 1.3, [6, -24], [6.4, -17]);
  },
  // sọc ngang và khăn quàng thắt nút
  sailor(g, s) {
    for (const y of [-17, -11, -5, 1]) line(g, '#34508c', 2.2, [-12.6, y], [-4, y + 1.2], [4, y + 1.2], [12.4, y]);
    shape(g, 'M-10 -27 C-4 -21 9 -21 12 -27 L10 -21.5 L5 -18.5 L-6 -21 Z', s.trim);
    shape(g, 'M3 -20 L-0.5 -11 L3.5 -13 L6.5 -10 L6.5 -19.5 Z', s.trim);
    oval(g, 4, -19.4, 2.3, 2, '#b93a2c');
  },
  // yếm, hai quai, khuy và túi ngực
  overalls(g, s) {
    const denim = '#5383cf';
    shape(g, 'M-13.6 -7 L13.6 -7 C13.8 -3 13.6 0 13 3 C5 5 -6 5 -13 3 C-13.6 0 -13.8 -3 -13.6 -7 Z', denim);
    shape(g, 'M-6 -19 L10 -19 L11.4 -6 L-7.4 -6 Z', denim);
    line(g, denim, 3, [-4.6, -18], [-7.4, -26.4]);
    line(g, denim, 3, [8.6, -18], [10, -26]);
    shape(g, 'M-1.5 -14.5 L6 -14.5 L6 -9.6 C5 -8 -0.5 -8 -1.5 -9.6 Z', '#3f6ab3');
    for (const x of [-4.4, 8.4]) oval(g, x, -17.4, 1.5, 1.5, s.top);
  },
  // nơ ở cổ
  blouse(g, s) {
    oval(g, 3, -15, 3, 2.8, s.trim);
    oval(g, 3, -15, 1.3, 1.2, '#ff8c6b');
  },
  // chấm bi, cổ trắng, thắt lưng
  dress(g, s) {
    for (const [x, y] of [[-6, -17], [1, -13], [8, -17], [-8, 1], [0, 4], [8, 1], [-12, 6.6], [13, 6.6]] as const) oval(g, x, y, 1.3, 1.3, s.trim);
    shape(g, 'M-8 -27.4 C-3 -29 8 -29 11 -27 C10 -22 6 -21 3 -23 C0 -20.6 -6 -21.6 -8 -27.4 Z', s.trim);
    line(g, s.topShade, 2.6, [-11.4, -7.4], [0, -6], [11.4, -7.4]);
  },
  // cổ đứng, nẹp, khuy vàng và hai túi
  raincoat(g, s) {
    line(g, s.topShade, 1.4, [3, -22], [3.4, 9.6]);
    for (const y of [-18, -11, -4, 3]) oval(g, 5.6, y, 1.5, 1.5, '#ffd34d');
    for (const x of [-9.5, 8.5]) shape(g, `M${x - 3.4} -2 L${x + 3.4} -2 L${x + 3} 3.4 L${x - 3} 3.4 Z`, s.topShade);
    shape(g, 'M-8 -28 C-2 -30 8 -30 11 -28 L10 -23.6 C5 -21.6 -3 -21.6 -7.6 -23.6 Z', s.trim);
  },
};

function hairBack(g: G, s: Style, y: number, m: Motion, w: number, swing: number): void {
  // đuôi tóc trễ nhịp so với đầu
  const lag = -7 * w + Math.sin((m.walked / CYCLE) * Math.PI * 4 - 0.9) * 3 * w + Math.sin(m.time * 1.3) * 1.2 * (1 - w) - swing;
  const grad = vertical(g, y - 44, y + 14, [[0, s.hair], [1, s.hairDark]]);
  shape(g, `M-18 ${y - 40} C-40 ${y - 42} ${-42 + lag} ${y - 14} ${-33 + lag * 1.5} ${y + 10} C${-28 + lag * 1.4} ${y + 6} ${-22 + lag} ${y - 2} -19 ${y - 18} Z`, grad);
  line(g, s.hairLight, 1.8, [-27, y - 32], [-32 + lag * 0.5, y - 18], [-32 + lag, y - 4]);
}

function drawHead(g: G, look: Look, s: Style, m: Motion, w: number, swing: number, shift: number): void {
  // gốc tọa độ ở cổ; mặt nhìn chếch về phía trước
  const sway = -1.6 * w + Math.sin((m.walked / CYCLE) * Math.PI * 4 - 0.7) * 1.1 * w + swing * 0.3;
  line(g, s.skinShade, 9, [0, 2], [0, -5]);
  const hair = vertical(g, -66, -8, [[0, s.hairLight], [0.28, s.hair], [1, s.hairDark]]);
  if (!s.girl) shape(g, `M-26 -30 C-31 -54 -14 -68 4 -66 C24 -66 32 -50 28 -32 L24 -14 L-20 -10 C-25 -14 -27 -22 -26 -30 Z`, hair);
  else shape(g, `M-26 -32 C-31 -55 -14 -68 4 -66 C25 -66 32 -50 28 -32 L27 -16 L-22 -9 C-26 -14 -27 -24 -26 -32 Z`, hair);

  // mặt
  shape(g, 'M-18 -36 C-19 -20 -14 -7 2 -4 C14 -3 25 -11 26 -24 C27 -36 25 -48 6 -50 C-10 -50 -18 -46 -18 -36 Z', horizontal(g, -20, 26, [[0, s.skinShade], [0.3, s.skin], [1, s.skin]]));
  oval(g, -17, -25, 4.6, 5.6, s.skin);
  oval(g, -16.6, -24.6, 2.3, 3.2, s.skinShade);
  g.save();
  g.translate(shift, 0);
  oval(g, -4, -14.5, 4.6, 2.6, 'rgba(255, 120, 110, 0.38)');
  oval(g, 21, -14.5, 3.4, 2.4, 'rgba(255, 120, 110, 0.38)');
  const face = faceOf(m);
  drawEye(g, s, 2, 4.9, -1, m.time, face);
  drawEye(g, s, 18, 4.1, 1, m.time, face);
  drawMouth(g, s, 11, face);
  g.restore();

  // tóc mái, đung đưa nhẹ theo bước
  const k = sway;
  if (!s.girl) {
    shape(g, `M-26 -28 C-32 -56 -12 -70 6 -67 C27 -66 32 -50 28 -32 C27 -36 25 -39 22 -42 C22 -38 ${20 + k} -35 ${17 + k} -33 C17 -37 15 -41 12 -43 C11 -38 ${7 + k} -34 ${2 + k} -31 C4 -36 3 -41 1 -43 C-3 -36 ${-9 + k} -31 -15 -30 C-15 -24 -17 -20 -20 -16 C-23 -19 -25 -23 -26 -28 Z`, hair);
    shape(g, `M-2 -66 C2 -73 ${10 + k} -74 ${14 + k} -71 C10 -70 9 -68 9 -65 Z`, s.hair);
  } else {
    shape(g, `M-26 -30 C-32 -57 -12 -70 6 -67 C27 -66 33 -49 28 -28 C${28 + k} -20 ${27 + k} -16 ${25 + k} -12 C25 -22 25 -34 21 -41 C16 -36 ${6 + k} -33 ${-4 + k} -33 C0 -36 2 -39 3 -42 C-3 -35 -10 -32 -15 -31 C-15 -23 ${-16 + k} -14 ${-20 + k} -6 C-25 -12 -26 -21 -26 -30 Z`, hair);
    oval(g, -22, -39, 5, 5, s.tie ?? '#ff8c6b');
    oval(g, -22, -39, 2.2, 2.2, '#ffd9c9');
  }
  if (look === 'rod_shop') shape(g, 'M2 -9 C6 -13 16 -13 20 -9 C22 -2 16 5 10 5 C3 5 0 -3 2 -9 Z', '#eef1f6');
  if (s.hat) {
    if (look === 'rod_shop') {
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
