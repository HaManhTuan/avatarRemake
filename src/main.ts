import { loadArt } from './art/pieces.ts';
import { SCENES } from './core/data/scenes.ts';
import { createGame } from './core/game.ts';
import { seededRng } from './core/rng.ts';
import type { Command, GameView } from './core/types.ts';
import { createAutosave } from './platform/autosave.ts';
import { createSaveStore } from './platform/saveStore.ts';
import { attach } from './platform/input.ts';
import { createRenderer, drawLook } from './render/renderer.ts';
import { createProfileForm } from './ui/createProfile.ts';
import { gatePanel } from './ui/gatePanel.ts';
import { corruptNotice, crashNotice, createBanner } from './ui/notices.ts';
import { panel } from './ui/panel.ts';

const stage = document.querySelector<HTMLElement>('#stage')!;
const store = createSaveStore(() => window.localStorage);
const opened = store.open();
// Chỉ có ở `vite build --mode test`; bản thật bị cắt cả nhánh này khi build.
const seed = import.meta.env.MODE === 'test' ? new URLSearchParams(location.search).get('seed') : null;
const game = createGame({
  start: opened.kind === 'loaded' ? { kind: 'save', save: opened.save } : { kind: 'empty', carry: opened.kind === 'empty' ? opened.carry : null },
  clock: { mono: () => performance.now(), wall: () => Date.now() },
  rng: seed === null ? Math.random : seededRng(Number(seed)),
});
if (import.meta.env.MODE === 'test') {
  Object.assign(window, { __gameTest: { seed: seed === null ? null : Number(seed), view: () => JSON.parse(JSON.stringify(game.view())) } });
}

const banner = createBanner();
stage.append(banner.el);
if (opened.kind === 'memoryOnly') banner.set('memory', 'Tiến độ sẽ không được lưu vì trình duyệt đang chặn lưu dữ liệu.');
const autosave = createAutosave(game, store, (ok) => banner.set('save', ok ? null : 'Không lưu được tiến độ vì trình duyệt hết chỗ. Bạn vẫn chơi tiếp được.'));

const scene = document.querySelector<HTMLCanvasElement>('#scene')!;
await loadArt();
const renderer = createRenderer(scene);

function show(panel: HTMLElement): void {
  stage.append(panel);
  panel.querySelector<HTMLElement>('[data-focus]')?.focus({ preventScroll: true });
}
function askProfile(): void {
  const form = createProfileForm({
    drawLook,
    onCreate(command) {
      const allowed = game.view().can(command);
      if (!allowed.ok) return allowed;
      autosave.after(game.dispatch(command));
      form.remove();
      return allowed;
    },
  });
  show(form);
}

if (opened.kind === 'corrupt') {
  const notice = corruptNotice(opened.backedUp, () => {
    notice.remove();
    askProfile();
  });
  show(notice);
} else if (game.view().phase === 'noProfile') {
  askProfile();
}

function send(command: Command): void {
  if (crashed) return;
  autosave.after(game.dispatch(command));
}
attach(scene, send);

/** Bảng đang hiện luôn khớp với bảng mà Game nói là đang mở. */
let shown: { id: string | null; el: HTMLElement | null } = { id: null, el: null };
function syncPanel(view: GameView): void {
  const id = view.openPanel && `${view.openPanel}/${view.gate}`;
  if (id === shown.id) return;
  shown.el?.remove();
  const el = view.openPanel && panelFor(view);
  shown = { id, el };
  if (el) show(el);
}
function panelFor(view: GameView): HTMLElement {
  const onClose = () => send({ type: 'closePanel' });
  if (view.gate) return gatePanel({ lakeId: view.gate, xu: view.hud!.xu, can: view.can, onEnter: send, onClose });
  // Nội dung cửa hàng và bảng nhiệm vụ có ở T10, T12, T13.
  const npc = SCENES[view.scene].npcs.find((n) => n.id === view.openPanel);
  return panel({ title: npc?.name ?? 'Nhiệm vụ', icon: npc ? 'hat' : 'quest', onClose }, Object.assign(document.createElement('p'), { className: 'panel-note', textContent: 'Chưa mở cửa. Bạn quay lại sau nhé.' }));
}

let crashed = false;
/** Tắt tự lưu trước mọi việc khác, để trạng thái dở không đè bản lưu tốt. */
function crash(): void {
  autosave.stop();
  if (crashed) return;
  crashed = true;
  show(crashNotice(() => location.reload()));
}
window.addEventListener('error', crash);
window.addEventListener('unhandledrejection', crash);

document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && autosave.flush());
window.addEventListener('pagehide', autosave.flush);

function frame(): void {
  if (crashed) return;
  autosave.after(game.tick());
  const view = game.view();
  renderer.draw(view, performance.now());
  syncPanel(view);
  requestAnimationFrame(frame);
}
frame();
document.documentElement.dataset.boot = 'ready';
