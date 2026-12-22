// Trang xem mẫu giao diện cho chủ dự án, dùng dữ liệu mẫu. Không có trong bản build thật.
import { bakeCharacter } from '../art/bakeCharacter.ts';
import { drawFrame, drawName, toCanvas } from '../art/canvas.ts';
import { type Face, loadArt, piece, type Pose } from '../art/pieces.ts';
import { bakeScene, flatten } from '../art/bakeScene.ts';
import { RODS } from '../core/data/rods.ts';
import { SCENES } from '../core/data/scenes.ts';
import type { Command, GameView } from '../core/types.ts';
import { type ActionBarProps, createActionBar } from './actionBar.ts';
import { h } from './dom.ts';
import { createHud, type HudData } from './hud.ts';
import { catchNotice } from './notices.ts';
import { createQteBar } from './qteBar.ts';
import { questBoard } from './questBoard.ts';
import { rodShop } from './rodShop.ts';

await loadArt();
const lake = toCanvas(flatten(bakeScene('lake_eco')));
const boy = bakeCharacter({ gender: 'male', outfit: 1 });
const NPC_LOOKS = [{ gender: 'male', outfit: 'LaoNgu' }, { gender: 'female', outfit: 'HangRong' }, { gender: 'male', outfit: 'ThuongLai' }] as const;
const npcs = SCENES.lake_eco.npcs.map((at, i) => [bakeCharacter(NPC_LOOKS[i]!).frame('stand', 'normal'), at] as const);
const noop = () => {};

const HUD: HudData = { sceneName: 'Hồ Sinh Thái', xu: 1240, stamina: 76, hunger: 58, durability: 41, maxDurability: 60, baitId: 'rice', baitCount: 9, basketCount: 3 };
const BAR: ActionBarProps = { mode: 'action', label: 'Quăng câu', shopsEnabled: true, muted: false };

interface Sample {
  id: string;
  hud?: Partial<HudData>;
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
  const { x, y } = { x: 80, y: 182 };
  drawFrame(ctx, boy.frame(s.pose, s.face), x, y);
  drawName(ctx, 'Bờm_9x', x, y);
  if (s.bubble) ctx.drawImage(toCanvas(piece(`bubble/${s.bubble}`)), x + 10, y - 74);
  const hud = createHud();
  hud.render({ ...HUD, ...s.hud });
  const bar = createActionBar(noop);
  bar.render({ ...BAR, ...s.bar });
  document.body.append(h('main', { id: s.id, class: 'frame' }, hud.el, h('section', { class: 'stage' }, canvas, s.overlay), bar.el));
}

/** Chỉ đủ những gì cửa hàng đọc; luật mua cần thật có ở T10. */
const SHOP = {
  hud: HUD,
  gear: { equippedRodId: 'bamboo_pro', rods: { bamboo_old: 30, bamboo_pro: 41 }, selectedBaitId: 'rice', baits: { rice: 9 } },
  can(command: Command) {
    const price = command.type === 'buyRod' ? RODS.find((r) => r.id === command.rodId)!.price : 0;
    return price > HUD.xu ? { ok: false, reason: 'not_enough_xu', missing: price - HUD.xu } : { ok: true };
  },
} as unknown as GameView;

const qte = createQteBar();
qte.render({ keys: ['up', 'left', 'down', 'right', 'up', 'left'], index: 2, mistakes: 0, leftMs: 3400, totalMs: 5600, slowed: true });

sample({ id: 'lake', pose: 'rod', face: 'normal' });
sample({ id: 'qte', pose: 'rod', face: 'tired', bubble: 'tired', overlay: qte.el, bar: { mode: 'qte' }, hud: { stamina: 20, durability: 8 } });
sample({
  id: 'shop', pose: 'stand', face: 'normal', hud: { hunger: 130 },
  bar: { blocked: 'Đóng bảng để câu tiếp' },
  overlay: rodShop(SHOP, noop, noop),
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
  hud: { sceneName: 'Hồ Nguyệt Quang', xu: 128560, stamina: -4, durability: 214, maxDurability: 220, baitId: 'worm', baitCount: 105, basketCount: 20 },
  bar: { blocked: 'Giỏ cá đã đầy' },
  overlay: catchNotice({ name: 'Cá mập con', tier: 'Hiếm', weight: 9.35, price: 442 }),
});
document.body.dataset.ready = 'true';
