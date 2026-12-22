import { type Box, drawLook, layoutOf } from './art/index.ts';
import { SCENES } from './core/data/scenes.ts';
import { createGame } from './core/game.ts';
import { seededRng } from './core/rng.ts';
import type { Arrow, Command } from './core/types.ts';
import { createSaveStore } from './platform/saveStore.ts';
import { createSession } from './platform/session.ts';
import { attach, attachArrows, attachSpace } from './platform/input.ts';
import { createRenderer } from './render/renderer.ts';
import { castButton, createActionBar } from './ui/actionBar.ts';
import { createProfileForm } from './ui/createProfile.ts';
import { attachFit } from './ui/fit.ts';
import { corruptNotice, crashNotice, createBanner } from './ui/notices.ts';
import { createPanelHost, show } from './ui/panelHost.ts';
import { screenFor } from './ui/screens.ts';
import { createTurnOverlay } from './ui/turnOverlay.ts';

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
let labels: Box[] = [];
/** Vị trí người chơi ở khung hình vừa vẽ, cho test so với tên. */
let drawnAt: { x: number; y: number } | null = null;
if (import.meta.env.MODE === 'test') {
  const busSign = () => {
    const { x0, y0, x1, y1 } = layoutOf(SCENES[game.view().scene]).busSign;
    return { text: 'biển bến xe', x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
  Object.assign(window, { __gameTest: { seed: seed === null ? null : Number(seed), view: () => JSON.parse(JSON.stringify(game.view())), labels: () => labels, drawnAt: () => drawnAt, busSign } });
}

const banner = createBanner();
stage.append(banner.el);
if (opened.kind === 'memoryOnly') banner.set('memory', 'Tiến độ sẽ không được lưu vì trình duyệt đang chặn lưu dữ liệu.');
const session = createSession({
  game,
  store,
  onSaveState: (ok) => banner.set('save', ok ? null : 'Không lưu được tiến độ vì trình duyệt hết chỗ. Bạn vẫn chơi tiếp được.'),
});

const scene = document.querySelector<HTMLCanvasElement>('#scene')!;
const renderer = createRenderer(scene);
attachFit(document.querySelector<HTMLElement>('#fit')!, document.querySelector<HTMLElement>('#frame')!, renderer.resize);
const hourNow = () => {
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
};

const frameEl = document.querySelector<HTMLElement>('#frame')!;
/** Xe đang chạy thì mọi lệnh của người chơi bị bỏ qua. */
const send = (command: Command) => void (renderer.riding() || session.send(command));
/** Khóa cả khung: click, phím và nút đều không tới được. */
function lock(riding: boolean): void {
  frameEl.inert = riding;
  document.documentElement.toggleAttribute('data-ride', riding);
}
function askProfile(): void {
  const form = createProfileForm({
    drawLook,
    onCreate(command) {
      const allowed = session.view().can(command);
      if (!allowed.ok) return allowed;
      send(command);
      form.remove();
      return allowed;
    },
  });
  show(stage, form);
}

if (opened.kind === 'corrupt') {
  const notice = corruptNotice(opened.backedUp, () => {
    notice.remove();
    askProfile();
  });
  show(stage, notice);
} else if (session.view().phase === 'noProfile') {
  askProfile();
}

attach(scene, send);
/** Nút chính và phím Space: cá đang cắn thì giật, còn lại là quăng. */
const press = () => send({ type: session.view().phase === 'bite' ? 'hook' : 'cast' });
attachSpace(press);
const pressArrow = (key: Arrow) => send({ type: 'qteKey', key });
attachArrows(pressArrow);
const bar = createActionBar((action) => {
  if (action === 'primary') press();
  else if (action === 'up' || action === 'down' || action === 'left' || action === 'right') pressArrow(action);
});
document.querySelector('#bar')!.replaceWith(bar.el);
const renderPanel = createPanelHost(stage, (view) => screenFor(view, send));
const renderTurn = createTurnOverlay(stage);

function crash(): void {
  if (session.stopped) return;
  session.stop();
  lock(false);
  show(stage, crashNotice(() => location.reload()));
}
window.addEventListener('error', crash);
window.addEventListener('unhandledrejection', crash);

document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && session.flush());
window.addEventListener('pagehide', () => session.flush());

function frame(now = performance.now()): void {
  if (session.stopped) return;
  session.tick();
  const view = session.view();
  labels = renderer.draw(view, now, hourNow());
  lock(renderer.riding());
  drawnAt = view.player && { x: view.player.x, y: view.player.y };
  renderPanel(view);
  renderTurn(view, now);
  bar.render({ mode: view.phase === 'qte' ? 'qte' : 'action', ...castButton(view), shopsEnabled: false, muted: view.settings.muted, primaryOnly: true });
  requestAnimationFrame(frame);
}
frame();
document.documentElement.dataset.boot = 'ready';
