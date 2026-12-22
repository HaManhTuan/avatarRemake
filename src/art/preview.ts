// Trang xem mẫu hình cho chủ dự án: 4 cảnh với nhân vật thật. Không nằm trong bản build của game.
import { SCENES } from '../core/data/scenes.ts';
import type { SceneId } from '../core/save.ts';
import { drawCharacter, drawName, layoutOf, sceneArt, sceneProps } from './index.ts';

for (const canvas of document.querySelectorAll<HTMLCanvasElement>('canvas[data-scene]')) {
  const id = canvas.dataset.scene as SceneId;
  const scene = SCENES[id];
  const g = canvas.getContext('2d')!;
  const art = sceneArt(id, 1);
  art.drawGround(g, 2);
  const people = [
    ...scene.npcs.map((n) => ({ ...n, look: n.id })),
    { ...scene.spawn, name: 'Bờm_9x', look: { gender: 'male', outfitId: 'male1' } as const },
    { x: scene.spawn.x + 36, y: scene.spawn.y, name: 'Bống_8x', look: { gender: 'female', outfitId: 'female1' } as const },
  ];
  const order = [
    ...sceneProps(layoutOf(scene)).map((p) => ({ y: p.y, draw: () => art.drawProp(g, p.id) })),
    ...people.map((p) => ({ y: p.y, draw: () => drawCharacter(g, p.look, { x: p.x * 2, y: p.y * 2, scale: 0.95 }, { walked: 0, stride: 0, turn: 1, time: 1 }) })),
  ];
  for (const o of order.sort((a, b) => a.y - b.y)) o.draw();
  for (const p of people) drawName(g, p.name, p.x * 2, p.y * 2 - 122);
}
document.body.dataset.ready = 'true';
