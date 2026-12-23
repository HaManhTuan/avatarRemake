import { expect, test } from 'vitest';
import type { GameView } from '../../src/core/types.ts';
import { createPanelHost } from '../../src/ui/panelHost.ts';
import { startGame } from '../support/game.ts';

/** Bảng dựng kế tiếp là bước hỏi lại. */
let asking = false;
/** Bảng dựng kế tiếp có mọi nút đều mờ. */
let disableNext = false;

/** Phần tử giả, đủ cho những gì host đụng tới. */
function setup() {
  [asking, disableNext] = [false, false];
  const doc: { activeElement: unknown; addEventListener: () => void } = { activeElement: null, addEventListener: () => {} };
  const onStage: unknown[] = [];
  const built: { body: { scrollTop: number }; buttons: { focus(): void }[]; text: { focus(): void; picked: boolean } }[] = [];
  let redraw = () => {};
  /** Thêm một khung chữ vào bảng, như ở Thống kê khi không chép được. */
  let withText = false;
  const build = (_: GameView, again: () => void) => {
    redraw = again;
    const disabled = disableNext;
    disableNext = false;
    const buttons = [0, 1].map((i) => {
      const button = { disabled, dataset: i ? { once: '' } : {}, focus: () => (doc.activeElement = button) };
      return button;
    });
    const text = { dataset: { key: 'text' }, picked: false, select: () => (text.picked = true), focus: () => (doc.activeElement = text) };
    const body = { scrollTop: 0 };
    const el = {
      body,
      dataset: asking ? { step: 'trade' } : {},
      buttons,
      text,
      ownerDocument: doc,
      querySelector: (what: string) => (what === '.panel-body' ? body : what === '[data-focus]' && asking ? buttons[1] : null),
      querySelectorAll: () => (withText ? [text, ...buttons] : buttons),
      focus: () => (doc.activeElement = el),
      remove: () => onStage.splice(onStage.indexOf(el), 1),
    };
    built.push(el);
    return el as unknown as HTMLElement;
  };
  const under = { inert: false, toggleAttribute: (_: string, on: boolean) => (under.inert = on) };
  const bar = { inert: false, toggleAttribute: (_: string, on: boolean) => (bar.inert = on) };
  const opener = { isConnected: true, focus: () => (doc.activeElement = opener) };
  doc.activeElement = opener;
  const stage = { append: (el: unknown) => onStage.push(el), children: [under], ownerDocument: doc };
  const render = createPanelHost(stage as unknown as HTMLElement, build, [bar as unknown as HTMLElement]);
  const base = startGame().game.view();
  const view = (openPanel: GameView['openPanel'], xu = 500): GameView => ({ ...base, openPanel, hud: { ...base.hud!, xu } });
  return { render, view, built, onStage, doc, under, bar, opener, redraw: () => redraw(), addText: () => (withText = true) };
}

test('không dựng lại khi không có gì đổi, gỡ bảng khi đóng', () => {
  const { render, view, built, onStage } = setup();
  render(view('rod_shop'));
  render(view('rod_shop'));
  expect(built).toHaveLength(1);
  render(view(null));
  expect(onStage).toEqual([]);
});

test('Xu đổi thì dựng lại và giữ focus ở đúng nút', () => {
  const { render, view, built, onStage, doc } = setup();
  render(view('rod_shop'));
  built[0]!.buttons[0]!.focus();
  render(view('rod_shop', 0));
  expect(onStage).toEqual([built[1]]);
  expect(doc.activeElement).toBe(built[1]!.buttons[0]);
});

test('mở bảng thì khóa phần bên dưới; đóng thì mở khóa và trả focus về chỗ cũ', () => {
  const { render, view, built, doc, under, bar, opener } = setup();
  render(view('rod_shop'));
  expect([under.inert, bar.inert]).toEqual([true, true]);
  built[0]!.buttons[0]!.focus();
  render(view(null));
  expect([under.inert, bar.inert]).toEqual([false, false]);
  expect(doc.activeElement).toBe(opener);
});

test('dựng lại mà nút đang chọn thành mờ thì focus về chính bảng, không nhảy sang nút khác', () => {
  const { render, view, built, doc } = setup();
  render(view('rod_shop'));
  built[0]!.buttons[0]!.focus();
  disableNext = true;
  render(view('rod_shop', 0));
  expect(doc.activeElement).toBe(built[1]);
});

test('nút chỉ bấm một lần (ăn) thì bấm xong focus về bảng, để Enter thêm lần nữa không ăn tiếp', () => {
  const { render, view, built, doc } = setup();
  render(view('inventory'));
  built[0]!.buttons[1]!.focus();
  render(view('inventory', 0));
  expect(doc.activeElement).toBe(built[1]);
});

test('bảng tự xin dựng lại (đổi mục) thì dựng lại dù dữ liệu không đổi', () => {
  const { render, view, built, redraw } = setup();
  render(view('rod_shop'));
  redraw();
  expect(built).toHaveLength(2);
  render(view('rod_shop'));
  expect(built).toHaveLength(2);
});

test('đang bôi đen khung chữ để chép mà chỉ số đổi thì khung mới vẫn được chọn và bôi đen', () => {
  const { render, view, built, doc, addText } = setup();
  addText();
  render(view('stats'));
  built[0]!.text.focus();
  render(view('stats', 0));
  expect(doc.activeElement).toBe(built[1]!.text);
  expect(built[1]!.text.picked).toBe(true);
});

test('TC-T27.2: sang bước hỏi lại thì chọn sẵn nút của bảng mới; lùi về thì trả đúng nút và chỗ cuộn cũ', () => {
  const { render, view, built, doc, redraw } = setup();
  render(view('rod_shop'));
  built[0]!.buttons[0]!.focus();
  built[0]!.body.scrollTop = 120;
  asking = true;
  redraw();
  expect(doc.activeElement).toBe(built[1]!.buttons[1]);
  asking = false;
  redraw();
  expect(doc.activeElement).toBe(built[2]!.buttons[0]);
  expect(built[2]!.body.scrollTop).toBe(120);
});

test('TC-T27.7: dữ liệu đổi trong lúc hỏi lại thì bảng hỏi còn nguyên, focus không nhảy, lùi về vẫn đúng chỗ', () => {
  const { render, view, built, doc, redraw } = setup();
  render(view('rod_shop'));
  built[0]!.buttons[0]!.focus();
  asking = true;
  redraw();
  built[1]!.buttons[0]!.focus();
  render(view('rod_shop', 400));
  expect(doc.activeElement).toBe(built[2]!.buttons[0]);
  asking = false;
  redraw();
  expect(doc.activeElement).toBe(built[3]!.buttons[0]);
});

test('TC-T27.15: lùi về nút chỉ bấm một lần (Dùng ngay) thì vẫn chọn nút đó; mua xong mới về bảng', () => {
  const { render, view, built, doc, redraw } = setup();
  render(view('food_shop'));
  built[0]!.buttons[1]!.focus();
  asking = true;
  redraw();
  asking = false;
  redraw();
  expect(doc.activeElement).toBe(built[2]!.buttons[1]);
  render(view('food_shop', 0));
  expect(doc.activeElement).toBe(built[3]);
});
