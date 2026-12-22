import { expect, test } from 'vitest';
import { SCENES } from '../../src/core/data/scenes.ts';
import { createWalker } from '../../src/core/world.ts';

function setup() {
  let now = 0;
  const walker = createWalker({ mono: () => now });
  walker.enter(SCENES.lake_eco);
  return { walker, wait: (ms: number) => (now += ms) };
}

test('chỉ báo tới nơi một lần, đúng giờ', () => {
  const { walker, wait } = setup();
  const from = walker.now().at;
  walker.go({ x: from.x + 12, y: from.y });
  wait(90);
  expect(walker.arrive()).toBeNull();
  expect(walker.now().walking).toBe(true);
  wait(10);
  expect(walker.arrive()).toEqual({ target: null });
  expect(walker.arrive()).toBeNull();
  expect(walker.now()).toEqual({ at: { x: from.x + 12, y: from.y }, facing: 'right', walking: false });
});

test('đổi cảnh giữa đường thì bỏ đường cũ và đứng ở chỗ xuất phát', () => {
  const { walker, wait } = setup();
  walker.go('rod_shop');
  wait(500);
  walker.enter(SCENES.village);
  wait(60_000);
  expect(walker.arrive()).toBeNull();
  expect(walker.now()).toEqual({ at: SCENES.village.spawn, facing: 'right', walking: false });
});
