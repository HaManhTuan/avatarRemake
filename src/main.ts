import { drawLook, loadArt } from './art/index.ts';
import { createGame } from './core/game.ts';
import { seededRng } from './core/rng.ts';
import type { Command } from './core/types.ts';
import { createSaveStore } from './platform/saveStore.ts';
import { createSession } from './platform/session.ts';
import { attach } from './platform/input.ts';
import { createRenderer } from './render/renderer.ts';
import { createProfileForm } from './ui/createProfile.ts';
import { corruptNotice, crashNotice, createBanner } from './ui/notices.ts';
import { createPanelHost, show } from './ui/panelHost.ts';
import { screenFor } from './ui/screens.ts';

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
const session = createSession({
  game,
  store,
  onSaveState: (ok) => banner.set('save', ok ? null : 'Không lưu được tiến độ vì trình duyệt hết chỗ. Bạn vẫn chơi tiếp được.'),
});

const scene = document.querySelector<HTMLCanvasElement>('#scene')!;
await loadArt();
const renderer = createRenderer(scene);

const send = (command: Command) => void session.send(command);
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
const renderPanel = createPanelHost(stage, (view) => screenFor(view, send));

function crash(): void {
  if (session.stopped) return;
  session.stop();
  show(stage, crashNotice(() => location.reload()));
}
window.addEventListener('error', crash);
window.addEventListener('unhandledrejection', crash);

document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && session.flush());
window.addEventListener('pagehide', () => session.flush());

function frame(): void {
  if (session.stopped) return;
  session.tick();
  const view = session.view();
  renderer.draw(view, performance.now());
  renderPanel(view);
  requestAnimationFrame(frame);
}
frame();
document.documentElement.dataset.boot = 'ready';
