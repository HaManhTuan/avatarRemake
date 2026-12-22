import { expect, test } from 'vitest';
import { SCENES } from '../../src/core/data/scenes.ts';
import { createGame } from '../../src/core/game.ts';
import { createSave } from '../../src/core/save.ts';
import { drawList } from '../../src/render/drawList.ts';

const save = createSave({ name: 'Bờm_9x', gender: 'male', outfitId: 'male1' });
save.location.sceneId = 'lake_eco';
const view = createGame({ start: { kind: 'save', save }, clock: { mono: () => 0, wall: () => 0 }, rng: () => 0.5 }).view();
const at = (x: number, y: number) => drawList({ ...view, player: { ...view.player!, x, y } });

test('TC-T5.13: vẽ theo y của chân, nên đi sau xe thì bị che, đi trước thì che xe', () => {
  const cart = SCENES.lake_eco.props.find((p) => p.id === 'cart')!;
  const order = (y: number) => at(190, y).sprites.map((s) => (s.kind === 'prop' ? s.id : s.kind));
  expect(order(cart.y - 1).indexOf('player')).toBeLessThan(order(cart.y - 1).indexOf('cart'));
  expect(order(cart.y + 1).indexOf('player')).toBeGreaterThan(order(cart.y + 1).indexOf('cart'));
  const ys = at(190, 215).sprites.map((s) => s.y);
  expect(ys).toEqual([...ys].sort((a, b) => a - b));
  expect(ys).toHaveLength(6);
});

test('TC-T5.13: có tên nhân vật và tên 3 NPC', () => {
  expect(at(190, 215).labels.map((l) => l.text).sort()).toEqual(['Bờm_9x', 'Cô Hàng Rong', 'Lão Ngư', 'Thương Lái'].sort());
});

test('ở làng có tên từng cổng hồ và bảng nhiệm vụ', () => {
  const village = drawList({ ...view, scene: 'village' });
  expect(village.labels.map((l) => l.text)).toEqual(expect.arrayContaining(['Hồ Sinh Thái', 'Hồ Hoàng Hôn', 'Hồ Nguyệt Quang', 'Nhiệm vụ']));
});
