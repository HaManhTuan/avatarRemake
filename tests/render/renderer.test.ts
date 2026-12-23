import { expect, test } from 'vitest';
import { layoutOf, sceneProps } from '../../src/art/layout.ts';
import { SCENES } from '../../src/core/data/scenes.ts';
import { createGame } from '../../src/core/game.ts';
import { createSave } from '../../src/core/save.ts';
import { drawList } from '../../src/render/drawList.ts';

const save = createSave({ name: 'Bờm_9x', gender: 'male', outfitId: 'male1' });
save.location.sceneId = 'lake_eco';
const view = createGame({ start: { kind: 'save', save }, clock: { mono: () => 0, wall: () => 0 }, rng: () => 0.5 }).view();
const feet = (id: 'village' | 'lake_eco') => sceneProps(layoutOf(SCENES[id]));
const at = (x: number, y: number) => drawList({ ...view, player: { ...view.player!, x, y } }, feet('lake_eco'));

test('TC-T5.13: vẽ theo y của chân, nên đi sau xe thì bị che, đi trước thì che xe', () => {
  const cart = feet('lake_eco').find((p) => p.id === 'cart')!;
  const order = (y: number) => at(190, y).sprites.map((s) => (s.kind === 'prop' ? s.id : s.kind));
  expect(order(cart.y - 1).indexOf('player')).toBeLessThan(order(cart.y - 1).indexOf('cart'));
  expect(order(cart.y + 1).indexOf('player')).toBeGreaterThan(order(cart.y + 1).indexOf('cart'));
  const ys = at(190, 215).sprites.map((s) => s.y);
  expect(ys).toEqual([...ys].sort((a, b) => a - b));
  // xe đồ ăn, quầy cá, bến xe, đèn, 3 NPC và người chơi
  expect(ys).toHaveLength(8);
});

test('TC-T16.1: NPC được vẽ đúng chỗ ghi trong sơ đồ', () => {
  const npcs = at(190, 215).sprites.flatMap((s) => (s.kind === 'npc' ? [[s.id, s.x, s.y]] : []));
  expect(npcs.sort()).toEqual(SCENES.lake_eco.npcs.map((n) => [n.id, n.x, n.y]).sort());
});

test('TC-T27.6 (AC-FR3.5): chỉ có tên nhân vật và bến xe, trên đầu NPC không có tên', () => {
  expect(at(190, 215).labels.map((l) => l.text).sort()).toEqual(['Bến xe', 'Bờm_9x']);
});

test('ở phố có tên bến xe, Tiệm Câu và bảng nhiệm vụ', () => {
  const village = drawList({ ...view, scene: 'village' }, feet('village'));
  expect(village.labels.map((l) => l.text).sort()).toEqual(['Bến xe', 'Bờm_9x', 'Nhiệm vụ', 'Tiệm Câu'].sort());
  expect(village.sprites.filter((s) => s.kind === 'passerby')).toHaveLength(2);
});
