// Trang xem mẫu hình cho chủ dự án: 4 cảnh với nhân vật thật. Không nằm trong bản build của game.
import { FISH } from '../core/data/fish.ts';
import { SCENES } from '../core/data/scenes.ts';
import type { Bubble, Expression } from '../core/types.ts';
import { outfitsOf, type SceneId } from '../core/save.ts';
import { bubbleAt, drawBubble, drawCharacter, drawName, fishPicture, layoutOf, type Motion, sceneArt, sceneProps, SIT_DROP } from './index.ts';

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
  for (const p of people) if (typeof p.look !== 'string') drawName(g, p.name, p.x * 2, p.y * 2 - 122);
}
// mỗi biểu cảm của BR13 trên hai nhân vật mẫu
const MOODS: [Expression, Bubble][] = [['IDLE_NORMAL', null], ['IDLE_YAWN', 'zzz'], ['TIRED_HUNGRY', 'water'], ['BITE_SHOCK', 'bite'], ['CATCH_HAPPY', 'happy'], ['CATCH_FAIL', 'sad'], ['RESTING_TREE', 'zzz']];
for (const gender of ['male', 'female'] as const) {
  const row = document.body.appendChild(document.createElement('div'));
  for (const [expression, bubble] of MOODS) {
    const low = expression === 'RESTING_TREE' ? SIT_DROP * 0.98 : 0;
    const canvas = row.appendChild(document.createElement('canvas'));
    canvas.width = canvas.height = 180;
    canvas.dataset.face = `${gender} ${expression}`;
    const g = canvas.getContext('2d')!;
    const feet = { x: 90, y: 170 };
    drawCharacter(g, { gender, outfitId: `${gender}1` }, { ...feet, scale: 0.98 }, { walked: 0, stride: 0, turn: 1, time: 1, expression });
    canvas.dataset.body = canvas.toDataURL();
    canvas.dataset.name = JSON.stringify(drawName(g, 'Bờm_9x', feet.x, feet.y - 128 * 0.98 + low));
    if (bubble) canvas.dataset.bubble = JSON.stringify(drawBubble(g, bubbleAt({ x: feet.x, y: feet.y + low }, 0.98, 'right'), bubble, 0));
  }
}
const fishes = document.body.appendChild(document.createElement('div'));
for (const { id } of FISH) fishes.append(fishPicture(id, 224));

// mọi bộ đồ ở 7 dáng (hàng trên) và 8 mặt (hàng dưới)
const POSES: Record<string, Partial<Motion>> = {
  'đứng': {}, 'đi': { walked: 10, stride: 1 }, 'cầm cần': { rod: true }, 'rũ vai': { expression: 'TIRED_HUNGRY' }, 'ngả sau': { expression: 'BITE_SHOCK' }, 'ngồi': { expression: 'RESTING_TREE' }, 'nhún': { expression: 'CATCH_HAPPY' },
};
const FACES: Record<string, Partial<Motion>> = {
  'thường': {}, 'chớp mắt': { time: 0.08 }, 'ngáp': { expression: 'IDLE_YAWN' }, 'mệt': { expression: 'TIRED_HUNGRY' }, 'giật mình': { expression: 'BITE_SHOCK' }, 'vui': { expression: 'CATCH_HAPPY' }, 'buồn': { expression: 'CATCH_FAIL' }, 'nhắm mắt': { expression: 'RESTING_TREE' },
};
for (const gender of ['male', 'female'] as const)
  for (const outfitId of outfitsOf(gender)) {
    const row = document.body.appendChild(document.createElement('div'));
    for (const [kind, motions] of [['pose', POSES], ['mood', FACES]] as const)
      for (const [name, motion] of Object.entries(motions)) {
        const canvas = row.appendChild(document.createElement('canvas'));
        [canvas.width, canvas.height] = kind === 'pose' ? [150, 150] : [80, 80];
        canvas.dataset[kind] = `${outfitId} ${name}`;
        const feet = kind === 'pose' ? { x: 60, y: 142 } : { x: 38, y: 142 };
        drawCharacter(canvas.getContext('2d')!, { gender, outfitId }, { ...feet, scale: 1 }, { walked: 0, stride: 0, turn: 1, time: 1, ...motion });
      }
  }
document.body.dataset.ready = 'true';
