// Trang xem mẫu giao diện cho chủ dự án, dùng dữ liệu mẫu. Không có trong bản build thật.
import { bakeCharacter } from '../art/bakeCharacter.ts';
import { drawFrame, drawName, toCanvas } from '../art/canvas.ts';
import { type Face, loadArt, piece, type Pose } from '../art/pieces.ts';
import { drawEcoLake, ECO_NPCS, ECO_SPOTS } from '../art/scenes/ecoLake.ts';
import { type ActionBarProps, createActionBar } from './actionBar.ts';
import { h } from './dom.ts';
import { createHud, type HudProps } from './hud.ts';
import { catchNotice } from './notices.ts';
import { createQteBar } from './qteBar.ts';
import { questBoard } from './questBoard.ts';
import { rodShop } from './rodShop.ts';

await loadArt();
const lake = toCanvas(drawEcoLake());
const boy = bakeCharacter({ gender: 'male', outfit: 1 });
const npcs = [
  [bakeCharacter({ gender: 'male', outfit: 'LaoNgu' }).frame('stand', 'normal'), ECO_NPCS.rod],
  [bakeCharacter({ gender: 'female', outfit: 'HangRong' }).frame('stand', 'normal'), ECO_NPCS.food],
  [bakeCharacter({ gender: 'male', outfit: 'ThuongLai' }).frame('stand', 'normal'), ECO_NPCS.fish],
] as const;
const noop = () => {};

const HUD: HudProps = { sceneName: 'Hồ Sinh Thái', xu: 1240, stamina: 76, satiety: 58, durability: 41, durabilityMax: 60, baitName: 'Mồi cơm', baitCount: 9, basketCount: 3 };
const BAR: ActionBarProps = { mode: 'action', label: 'Quăng câu', shopsEnabled: true, muted: false };

interface Sample {
  id: string;
  hud?: Partial<HudProps>;
  bar?: Partial<ActionBarProps>;
  pose: Pose;
  face: Face;
  bubble?: string;
  overlay?: Node;
}

function sample(s: Sample) {
  const canvas = h('canvas', { class: 'scene', width: 960, height: 480 });
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.scale(2, 2);
  ctx.drawImage(lake, 0, 0);
  for (const [who, at] of npcs) drawFrame(ctx, who, at.x, at.y);
  const { x, y } = ECO_SPOTS.left;
  drawFrame(ctx, boy.frame(s.pose, s.face), x, y);
  drawName(ctx, 'Bờm_9x', x, y);
  if (s.bubble) ctx.drawImage(toCanvas(piece(`bubble/${s.bubble}`)), x + 10, y - 74);
  const hud = createHud();
  hud.render({ ...HUD, ...s.hud });
  const bar = createActionBar(noop);
  bar.render({ ...BAR, ...s.bar });
  document.body.append(h('main', { id: s.id, class: 'frame' }, hud.el, h('section', { class: 'stage' }, canvas, s.overlay), bar.el));
}

const qte = createQteBar();
qte.render({ keys: ['up', 'left', 'down', 'right', 'up', 'left'], index: 2, mistakes: 0, timeLeft: 3.4, timeTotal: 5.6, slowed: true });

sample({ id: 'lake', pose: 'rod', face: 'normal' });
sample({ id: 'qte', pose: 'rod', face: 'tired', bubble: 'tired', overlay: qte.el, bar: { mode: 'qte' }, hud: { stamina: 20, durability: 8 } });
sample({
  id: 'shop', pose: 'stand', face: 'normal', hud: { satiety: 130 },
  bar: { blocked: 'Đóng bảng để câu tiếp' },
  overlay: rodShop({
    xu: 1240,
    rods: [
      { id: 'bamboo_old', name: 'Cần tre', price: 0, durability: 30, extraTime: 0, rareBonus: 0, owned: true, equipped: false },
      { id: 'bamboo_pro', name: 'Cần trúc', price: 500, durability: 60, extraTime: 1.2, rareBonus: 5, owned: true, equipped: true },
      { id: 'iron_rod', name: 'Cần sắt', price: 3000, durability: 100, extraTime: 2.2, rareBonus: 10, owned: false, equipped: false },
      { id: 'carbon_rod', name: 'Cần carbon', price: 12000, durability: 150, extraTime: 3, rareBonus: 15, owned: false, equipped: false },
      { id: 'vip_rod', name: 'Cần VIP Hoàng Kim', price: 63000, durability: 220, extraTime: 4, rareBonus: 22, owned: false, equipped: false },
    ],
    onBuy: noop, onEquip: noop, onTab: noop, onClose: noop,
  }),
});
sample({
  id: 'quests', pose: 'stand', face: 'normal',
  bar: { blocked: 'Đóng bảng để câu tiếp', muted: true },
  overlay: questBoard(
    [
      { title: 'Câu 10 con bất kỳ', done: 10, target: 10 },
      { title: 'Bán cá được 500 Xu', done: 320, target: 500 },
      { title: 'Câu 5 con ở Hồ Sinh Thái', done: 3, target: 5 },
    ],
    noop,
  ),
});
sample({
  id: 'result', pose: 'stand', face: 'happy', bubble: 'happy',
  hud: { sceneName: 'Hồ Nguyệt Quang', xu: 128560, stamina: -4, durability: 214, durabilityMax: 220, baitName: 'Mồi trùn', baitCount: 105, basketCount: 20 },
  bar: { blocked: 'Giỏ cá đã đầy' },
  overlay: catchNotice({ name: 'Cá mập con', tier: 'Hiếm', weight: 9.35, price: 442 }),
});
document.body.dataset.ready = 'true';
