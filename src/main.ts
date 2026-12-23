import { type Box, drawFace, drawLook, layoutOf } from './art/index.ts';
import { SCENES } from './core/data/scenes.ts';
import { createGame } from './core/game.ts';
import { seededRng } from './core/rng.ts';
import type { Arrow, Command, GameEvent } from './core/types.ts';
import { createAudio, soundOf } from './platform/audio.ts';
import { createSaveStore, KEYS } from './platform/saveStore.ts';
import playNormal from './platform/samples/play-normal.json';
import playTired from './platform/samples/play-tired.json';
import { createSession } from './platform/session.ts';
import { attach, attachArrows, attachSpace } from './platform/input.ts';
import { createRenderer } from './render/renderer.ts';
import { castButton, createActionBar, disabledActions, shopOf } from './ui/actionBar.ts';
import { createChargeCard } from './ui/chargeCard.ts';
import { createProfileForm } from './ui/createProfile.ts';
import { xu } from './ui/dom.ts';
import { attachFit } from './ui/fit.ts';
import { createHud } from './ui/hud.ts';
import { corruptNotice, crashNotice, createBanner, createToasts, otherTabNotice } from './ui/notices.ts';
import { createPanelHost, show } from './ui/panelHost.ts';
import { questTitle } from './ui/questBoard.ts';
import { createScreens, shopName } from './ui/screens.ts';
import { createTurnOverlay } from './ui/turnOverlay.ts';

const stage = document.querySelector<HTMLElement>('#stage')!;
const store = createSaveStore(() => window.localStorage);
// Bản build test: `?mau=thuong` hoặc `?mau=met` nạp bản lưu mẫu để chơi thử, F5 là nạp lại từ đầu.
if (import.meta.env.MODE === 'test') {
  const mau = new URLSearchParams(location.search).get('mau');
  const sample = mau === 'thuong' ? playNormal : mau === 'met' ? playTired : null;
  if (sample) localStorage.setItem(KEYS.save, JSON.stringify(sample));
}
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
  // khai báo hàm nên gọi được trước chỗ nó được viết
  onLost: () => halt(otherTabNotice(() => location.reload())),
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
const audio = createAudio();
const toasts = createToasts();
const charge = createChargeCard();
frameEl.append(toasts.el, charge.el);
/** Báo cho người chơi những gì vừa xảy ra. Mọi sự kiện của Game đi qua đây. */
function notify(events: GameEvent[]): void {
  for (const e of events) {
    const sound = soundOf(e);
    if (sound) audio.play(sound.name, sound.pitch);
    if (e.type === 'ate') charge.play(e, session.view().player!, performance.now());
    if (e.type !== 'questDone') continue;
    const lines = [questTitle(session.view().quests.items[e.index]!), `Được thưởng ${xu(e.reward)}`];
    if (e.bonus) lines.push(`Đủ 3 việc, thêm ${xu(e.bonus)}`);
    toasts.add('Xong việc!', ...lines);
  }
}
/** Xe đang chạy thì mọi lệnh của người chơi bị bỏ qua. */
const send = (command: Command) => void (renderer.riding() || notify(session.send(command)));
/** Khóa cả khung: click, phím và nút đều không tới được. */
function lock(riding: boolean): void {
  frameEl.inert = riding;
  document.documentElement.toggleAttribute('data-ride', riding);
}
/** Đang có màn tạo nhân vật hoặc lời báo đứng trước nó. */
let asking = false;
function askProfile(): void {
  asking = true;
  const form = createProfileForm({
    drawLook,
    onCreate(command) {
      const allowed = session.view().can(command);
      if (!allowed.ok) return allowed;
      send(command);
      form.remove();
      asking = false;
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
  asking = true;
  show(stage, notice);
}

// nghe trước mọi chỗ khác: thao tác nào cũng tính vào giờ chơi, kể cả khi nút đó không làm gì
for (const type of ['pointerdown', 'keydown'])
  window.addEventListener(
    type,
    () => {
      audio.unlock();
      notify(session.send({ type: 'userActive' }));
    },
    { capture: true },
  );
attach(scene, send);
/** Nút chính và phím Space: cá đang cắn thì giật, còn lại là quăng. */
const press = () => send({ type: session.view().phase === 'bite' ? 'hook' : 'cast' });
attachSpace(press);
const pressArrow = (key: Arrow) => send({ type: 'qteKey', key });
attachArrows(pressArrow);
const bar = createActionBar((action) => {
  const shop = shopOf(action);
  if (action === 'primary') press();
  else if (shop) send({ type: 'walkTo', to: shop });
  else if (action === 'mute') send({ type: 'setMuted', muted: !session.view().settings.muted });
  else if (action === 'menu') send({ type: 'openPanel', panel: 'settings' });
  else if (action === 'inventory' || action === 'quests') send({ type: 'openPanel', panel: action });
  else if (action === 'up' || action === 'down' || action === 'left' || action === 'right') pressArrow(action);
});
document.querySelector('#bar')!.replaceWith(bar.el);
const hud = createHud({ drawFace, onOpen: (panel) => send({ type: 'openPanel', panel }) });
const hudSlot = document.querySelector<HTMLElement>('#hud')!;
const renderPanel = createPanelHost(stage, createScreens({ send, onReset: restart, drawLook }), [hudSlot, bar.el]);
const renderTurn = createTurnOverlay(stage);

/** Chơi lại từ đầu, sau khi đã hỏi lại. */
function restart(): void {
  const { ok, events } = session.reset();
  notify(events);
  if (!ok && !session.stopped) toasts.add('Chưa chơi lại được', 'Trình duyệt hết chỗ lưu. Ván này vẫn còn nguyên.');
}

/** Ván dừng hẳn: chỉ còn lời báo bấm được. */
function halt(notice: HTMLElement): void {
  lock(false);
  for (const el of [hudSlot, bar.el, ...stage.children]) el.toggleAttribute('inert', true);
  show(stage, notice);
}
function crash(): void {
  if (session.stopped) return;
  session.stop();
  halt(crashNotice(() => location.reload()));
}
window.addEventListener('error', crash);
window.addEventListener('unhandledrejection', crash);

document.addEventListener('visibilitychange', () => {
  const visible = document.visibilityState !== 'hidden';
  // không qua `send`: xe đang chạy thì vẫn phải biết tab bị ẩn
  notify(session.send({ type: 'visibilityChanged', visible }));
  if (!visible) session.flush();
});
window.addEventListener('pagehide', () => session.flush());
// tab khác vừa chiếm khóa; hoặc trang được trình duyệt khôi phục từ bộ nhớ đệm sau khi tab khác đã chơi
window.addEventListener('storage', () => session.checkOwner());
window.addEventListener('pageshow', () => session.checkOwner());

function frame(now = performance.now()): void {
  if (session.stopped) return;
  notify(session.tick());
  // vừa lưu thì mới biết tab khác đã chiếm khóa: giữ nguyên lời báo
  if (session.stopped) return;
  const view = session.view();
  labels = renderer.draw(view, now, hourNow());
  lock(renderer.riding());
  drawnAt = view.player && { x: view.player.x, y: view.player.y };
  renderPanel(view);
  renderTurn(view, now);
  charge.render(performance.now());
  audio.setMuted(view.settings.muted);
  const disabled = disabledActions(view);
  if (view.hud) {
    if (!hud.el.isConnected) hudSlot.replaceChildren(hud.el);
    hud.render(view.hud, view.player!, disabled.includes('menu'));
    // người mới thì mở hướng dẫn một lần, lúc chưa làm gì
    if (!view.settings.guideSeen && view.phase === 'free') send({ type: 'openPanel', panel: 'guide' });
  } else {
    hud.el.remove();
    // sau khi bảng đã đóng, để ô tên giữ được focus
    if (!asking) askProfile();
  }
  bar.render({
    mode: view.phase === 'qte' ? 'qte' : 'action',
    ...castButton(view),
    rodShopName: shopName(view, 'rod_shop'),
    disabled,
    muted: view.settings.muted,
  });
  requestAnimationFrame(frame);
}
frame();
document.documentElement.dataset.boot = 'ready';
