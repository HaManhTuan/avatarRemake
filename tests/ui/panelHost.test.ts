import { expect, test } from 'vitest';
import type { GameView } from '../../src/core/types.ts';
import { createPanelHost } from '../../src/ui/panelHost.ts';
import { startGame } from '../support/game.ts';

/** Phần tử giả, đủ cho những gì host đụng tới. */
function setup() {
  const doc: { activeElement: unknown } = { activeElement: null };
  const onStage: unknown[] = [];
  const built: { buttons: { focus(): void }[] }[] = [];
  const build = () => {
    const buttons = [0, 1].map(() => {
      const button = { focus: () => (doc.activeElement = button) };
      return button;
    });
    const el = {
      buttons,
      ownerDocument: doc,
      querySelector: () => null,
      querySelectorAll: () => buttons,
      remove: () => onStage.splice(onStage.indexOf(el), 1),
    };
    built.push(el);
    return el as unknown as HTMLElement;
  };
  const under = { inert: false, toggleAttribute: (_: string, on: boolean) => (under.inert = on) };
  const opener = { isConnected: true, focus: () => (doc.activeElement = opener) };
  doc.activeElement = opener;
  const stage = { append: (el: unknown) => onStage.push(el), children: [under], ownerDocument: doc };
  const render = createPanelHost(stage as unknown as HTMLElement, build);
  const base = startGame().game.view();
  const view = (openPanel: GameView['openPanel'], xu = 500): GameView => ({ ...base, openPanel, hud: { ...base.hud!, xu } });
  return { render, view, built, onStage, doc, under, opener };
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
  built[0]!.buttons[1]!.focus();
  render(view('rod_shop', 0));
  expect(onStage).toEqual([built[1]]);
  expect(doc.activeElement).toBe(built[1]!.buttons[1]);
});

test('mở bảng thì khóa phần bên dưới; đóng thì mở khóa và trả focus về chỗ cũ', () => {
  const { render, view, built, doc, under, opener } = setup();
  render(view('rod_shop'));
  expect(under.inert).toBe(true);
  built[0]!.buttons[0]!.focus();
  render(view(null));
  expect(under.inert).toBe(false);
  expect(doc.activeElement).toBe(opener);
});
