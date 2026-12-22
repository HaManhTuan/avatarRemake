// Trang xem mẫu hình cho chủ dự án (T2). Không nằm trong bản build của game.
import { bakeCharacter, type Look } from './bakeCharacter.ts';
import { type Face, loadArt, piece, type Pose } from './pieces.ts';
import { drawFrame, drawName, toCanvas } from './canvas.ts';
import { bakeScene, flatten } from './bakeScene.ts';
import { SCENES } from '../core/data/scenes.ts';

type Npc = (typeof SCENES.lake_eco.npcs)[number];
await loadArt();
const [LAO_NGU, HANG_RONG, THUONG_LAI] = SCENES.lake_eco.npcs as [Npc, Npc, Npc];
const LEFT = { x: 80, y: 182, face: 'right' };
const RIGHT = { x: 400, y: 182, face: 'left' };
const boy: Look = { gender: 'male', outfit: 1 };
const girl: Look = { gender: 'female', outfit: 1 };
const sheets = { male: bakeCharacter(boy), female: bakeCharacter(girl) };

const scaled = (canvas: HTMLCanvasElement, scale: number) => {
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.scale(scale, scale);
  return ctx;
};
const ctx = scaled(document.querySelector('#scene')!, 2);
ctx.drawImage(toCanvas(flatten(bakeScene('lake_eco'))), 0, 0);

function shadow(x: number, y: number) {
  ctx.fillStyle = 'rgba(40, 25, 15, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y, 11, 3, 0, 0, 7);
  ctx.fill();
}
function put(who: 'male' | 'female', pose: Pose, face: Face, x: number, y: number, bubble?: string, flip = false) {
  shadow(x, y);
  drawFrame(ctx, sheets[who].frame(pose, face), x, y, flip);
  if (bubble) ctx.drawImage(toCanvas(piece(`bubble/${bubble}`)), x + 10, y - 74);
}
function rod(spot: { x: number; y: number; face: string }, bobX: number, bobY: number) {
  const dir = spot.face === 'left' ? -1 : 1;
  const [x, y] = [spot.x + dir * 12, spot.y - 17];
  const line = (color: string, width: number, draw: () => void) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    draw();
    ctx.stroke();
  };
  line('#5a3820', 2, () => (ctx.moveTo(x, y), ctx.lineTo(x + dir * 34, y - 26)));
  line('rgba(255,255,255,0.85)', 0.6, () => (ctx.moveTo(x + dir * 34, y - 26), ctx.quadraticCurveTo(x + dir * 44, y, bobX, bobY)));
  ctx.fillStyle = '#fff';
  ctx.fillRect(bobX - 2, bobY, 4, 3);
  ctx.fillStyle = '#e2473f';
  ctx.fillRect(bobX - 2, bobY - 3, 4, 3);
}

const npc = (outfit: Look['outfit'], gender: Look['gender'], at: { x: number; y: number }) => {
  const sheet = bakeCharacter({ gender, outfit });
  shadow(at.x, at.y);
  drawFrame(ctx, sheet.frame('stand', 'normal'), at.x, at.y);
};
npc('LaoNgu', 'male', LAO_NGU);
put('male', 'rod', 'yawn', LEFT.x, LEFT.y, 'sleep');
rod(LEFT, 146, 176);
put('female', 'rod', 'normal', RIGHT.x, RIGHT.y, undefined, true);
rod(RIGHT, 352, 166);
npc('HangRong', 'female', HANG_RONG);
npc('ThuongLai', 'male', THUONG_LAI);
drawName(ctx, LAO_NGU.name, LAO_NGU.x, LAO_NGU.y, '#ffffff');
drawName(ctx, HANG_RONG.name, HANG_RONG.x, HANG_RONG.y, '#ffffff');
drawName(ctx, THUONG_LAI.name, THUONG_LAI.x, THUONG_LAI.y, '#ffffff');
drawName(ctx, 'Bờm_9x', LEFT.x, LEFT.y);
drawName(ctx, 'Bống_8x', RIGHT.x, RIGHT.y);

const NAMES: [Face, Pose, string, string?][] = [
  ['normal', 'stand', 'Thường'],
  ['yawn', 'stand', 'Ngáp', 'sleep'],
  ['happy', 'stand', 'Vui', 'happy'],
  ['sad', 'droop', 'Buồn', 'sad'],
  ['shock', 'lean', 'Giật mình', 'shock'],
  ['tired', 'droop', 'Mệt', 'tired'],
];
for (const who of ['male', 'female'] as const)
  for (const [face, pose, label, bubble] of NAMES) {
    const canvas = Object.assign(document.createElement('canvas'), { width: 150, height: 204 });
    const c = scaled(canvas, 3);
    c.drawImage(toCanvas(sheets[who].frame(pose, face)), 8, 18);
    if (bubble) c.drawImage(toCanvas(piece(`bubble/${bubble}`)), 33, 0);
    const fig = document.createElement('figure');
    const cap = Object.assign(document.createElement('figcaption'), { textContent: label });
    fig.append(canvas, cap);
    document.querySelector('#faces')!.append(fig);
  }
document.body.dataset.ready = 'true';
