import { expect, test } from 'vitest';
import { legsAt } from '../../src/art/character.ts';
import { styleOf } from '../../src/art/looks.ts';
import { scaleAt, stepGait } from '../../src/render/motion.ts';
import { startGame } from '../support/game.ts';

/** Đi bộ 200 đơn vị ở phố, ghi lại chân ở từng khung hình, theo tọa độ khung 960x480. */
function stroll() {
  const { game, wait } = startGame({ scene: 'village' });
  game.dispatch({ type: 'walkTo', to: { x: 40, y: 192 } });
  let gait = stepGait(null, game.view(), 0);
  const frames = [];
  for (let i = 0; i < 400; i++) {
    wait(1000 / 60);
    const view = game.view();
    gait = stepGait(gait, view, 1 / 60);
    const legs = legsAt(gait.walked, gait.stride);
    const scale = scaleAt(view.player!.y);
    const ground = (f: { x: number }) => view.player!.x * 2 + gait.turn * scale * f.x;
    frames.push({ view, gait, legs, near: ground(legs.near), far: ground(legs.far) });
  }
  return frames;
}

test('TC-T16.3: hai chân thay nhau bước, chân chạm đất không trượt, tới nơi thì đứng', () => {
  const frames = stroll();
  const cruise = frames.filter((f) => f.view.phase === 'walking' && f.gait.stride === 1 && f.gait.turn === -1);
  expect(cruise.length).toBeGreaterThan(60);
  // chân nào đang nhấc: phải đổi qua lại nhiều lần
  const lifted = cruise.map((f) => (f.legs.near.y < -0.5 ? 'near' : f.legs.far.y < -0.5 ? 'far' : null)).filter(Boolean);
  expect(lifted.filter((leg, i) => i && leg !== lifted[i - 1]).length).toBeGreaterThanOrEqual(6);
  let grounded = 0;
  for (let i = 1; i < cruise.length; i++)
    for (const leg of ['near', 'far'] as const) {
      const [a, b] = [cruise[i - 1]!, cruise[i]!];
      // bỏ khung chân vừa chạm hoặc vừa rời đất
      if (a.legs[leg].y !== 0 || b.legs[leg].y !== 0 || b.legs[leg].x > a.legs[leg].x) continue;
      grounded++;
      expect(Math.abs(b[leg] - a[leg])).toBeLessThan(0.01);
    }
  expect(grounded).toBeGreaterThan(40);
  const last = frames.at(-1)!;
  expect(last.view.phase).toBe('free');
  expect(last.gait.stride).toBe(0);
  expect(Math.abs(last.legs.near.y)).toBe(0);
  expect(Math.abs(last.legs.far.y)).toBe(0);
});

test('TC-T16.6: bộ 2 và 3 chưa có hình nên dùng hình bộ 1', () => {
  for (const gender of ['male', 'female'] as const)
    for (const n of [2, 3]) expect(styleOf({ gender, outfitId: `${gender}${n}` })).toBe(styleOf({ gender, outfitId: `${gender}1` }));
  expect(styleOf({ gender: 'male', outfitId: 'male1' })).not.toBe(styleOf({ gender: 'female', outfitId: 'female1' }));
});
