// Trang xem mẫu hình cho chủ dự án (T2). Không nằm trong bản build của game.
import { bakeCharacter, type Look } from './bakeCharacter.ts';
import { type Face, loadArt, piece, type Pose } from './pieces.ts';
import { drawFrame, drawName, toCanvas } from './canvas.ts';
import { drawEcoLake, ECO_NPCS, ECO_SPOTS } from './scenes/ecoLake.ts';

await loadArt();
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
ctx.drawImage(toCanvas(drawEcoLake()), 0, 0);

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
npc('LaoNgu', 'male', ECO_NPCS.rod);
put('male', 'rod', 'yawn', ECO_SPOTS.left.x, ECO_SPOTS.left.y, 'sleep');
rod(ECO_SPOTS.left, 146, 176);
put('female', 'rod', 'normal', ECO_SPOTS.right.x, ECO_SPOTS.right.y, undefined, true);
rod(ECO_SPOTS.right, 352, 166);
npc('HangRong', 'female', ECO_NPCS.food);
npc('ThuongLai', 'male', ECO_NPCS.fish);
drawName(ctx, 'Lão Ngư', ECO_NPCS.rod.x, ECO_NPCS.rod.y, '#ffffff');
drawName(ctx, 'Cô Hàng Rong', ECO_NPCS.food.x, ECO_NPCS.food.y, '#ffffff');
drawName(ctx, 'Thương Lái', ECO_NPCS.fish.x, ECO_NPCS.fish.y, '#ffffff');
drawName(ctx, 'Bờm_9x', ECO_SPOTS.left.x, ECO_SPOTS.left.y);
drawName(ctx, 'Bống_8x', ECO_SPOTS.right.x, ECO_SPOTS.right.y);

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
