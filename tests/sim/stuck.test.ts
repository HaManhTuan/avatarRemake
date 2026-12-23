import { expect, test } from 'vitest';
import { seededRng } from '../../src/core/rng.ts';
import { newSave } from '../support/game.ts';
import { createPlayer, doSomething, recover } from './player.ts';

test('TC-T21.1: 1.000 ván, mỗi ván 500 lượt, chơi ngẫu nhiên: không ván nào kẹt', () => {
  let recovered = 0;
  for (let seed = 1; seed <= 1000; seed++) {
    const rng = seededRng(seed);
    const p = createPlayer(newSave(), rng);
    for (let turn = 0; turn < 500; ) {
      if (rng() < 0.3) doSomething(p, rng);
      p.toSpot();
      if (p.fish(rng() < 0.7)) turn++;
      else {
        recovered++;
        expect(recover(p), `ván ${seed}, lượt ${turn}: ${JSON.stringify(p.view().hud)}`).toBe(true);
      }
    }
  }
  // người chơi ngẫu nhiên phải thật sự rơi vào cảnh hết đồ thì phép thử mới có nghĩa
  expect(recovered).toBeGreaterThan(1000);
});

test('TC-T21.3: Cần tre 0/30, 0 Xu, 0 mồi, giỏ rỗng, thể lực 0 vẫn câu lại được', () => {
  const save = newSave((s) => {
    s.currency.xu = 0;
    s.equipment.rods.bamboo_old = 0;
    s.equipment.baits = { rice: 0, worm: 0, shrimp: 0, vip_bait: 0 };
    s.stats = { stamina: 0, hunger: 0 };
    s.location.sceneId = 'lake_eco';
  });
  const p = createPlayer(save, seededRng(1));
  p.toSpot();
  expect(p.fish(true)).toBe(false);
  expect(recover(p)).toBe(true);
  expect(p.fish(true)).toBe(true);
});
