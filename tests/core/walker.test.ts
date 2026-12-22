import { describe, expect, test } from 'vitest';
import { SCENES } from '../../src/core/data/scenes.ts';
import { createWalker, MAX_SPEED } from '../../src/core/world.ts';

function setup() {
  let now = 0;
  const walker = createWalker({ mono: () => now });
  walker.enter(SCENES.lake_eco);
  return { walker, wait: (ms: number) => (now += ms) };
}
const FAR = { x: 260, y: 220 };

/** Đi tới `FAR` với đúng số khung hình mỗi giây, trả về các mẫu và giờ tới. */
function run(fps: number) {
  const { walker, wait } = setup();
  walker.go(FAR);
  const speeds: number[] = [];
  for (let frame = 1; ; frame++) {
    wait(1000 / fps);
    if (walker.arrive()) return { speeds, seconds: frame / fps };
    speeds.push(walker.now().speed);
  }
}

test('TC-T25.12: 30 và 144 khung hình tới cùng lúc, có tăng và giảm tốc, không quá 82', () => {
  const [slow, fast] = [run(30), run(144)];
  expect(Math.abs(slow.seconds - fast.seconds)).toBeLessThanOrEqual(1 / 30 + 0.001);
  expect(Math.max(...fast.speeds)).toBeCloseTo(MAX_SPEED);
  expect(Math.max(...fast.speeds)).toBeLessThanOrEqual(MAX_SPEED + 1e-9);
  expect(fast.speeds[0]!).toBeLessThan(MAX_SPEED / 2);
  expect(fast.speeds.at(-1)!).toBeLessThan(MAX_SPEED / 2);
});

test('TC-T25.20: đổi hướng giữa đường thì giữ tốc độ, walked không giảm', () => {
  const { walker, wait } = setup();
  walker.go(FAR);
  wait(1000);
  const before = walker.now();
  walker.go(SCENES.lake_eco.spawn);
  const after = walker.now();
  expect(after.speed).toBeCloseTo(before.speed);
  expect(after.walked).toBeCloseTo(before.walked);
  wait(300);
  expect(walker.now().walked).toBeGreaterThan(before.walked);
  expect(walker.now().facing).toBe('left');
});

describe('báo tới nơi', () => {
  test('chỉ một lần, đúng giờ', () => {
    const { walker, wait } = setup();
    const from = walker.now().at;
    walker.go({ x: from.x + 12, y: from.y });
    wait(50);
    expect(walker.arrive()).toBeNull();
    expect(walker.now().walking).toBe(true);
    wait(2000);
    expect(walker.arrive()).toEqual({ target: null });
    expect(walker.arrive()).toBeNull();
    expect(walker.now()).toMatchObject({ at: { x: from.x + 12, y: from.y }, facing: 'right', walking: false, speed: 0, walked: 12 });
  });

  test('đổi cảnh giữa đường thì bỏ đường cũ và đứng ở chỗ xuất phát', () => {
    const { walker, wait } = setup();
    walker.go('rod_shop');
    wait(500);
    walker.enter(SCENES.village);
    wait(60_000);
    expect(walker.arrive()).toBeNull();
    expect(walker.now()).toMatchObject({ at: SCENES.village.spawn, facing: 'right', walking: false, speed: 0 });
  });
});

test('bấm lại đúng đích khi đang đi hết tốc độ thì không tới muộn hơn', () => {
  const once = run(100).seconds;
  const { walker, wait } = setup();
  walker.go(FAR);
  wait(1000);
  expect(walker.now().speed).toBeCloseTo(MAX_SPEED);
  walker.go(FAR);
  wait(100);
  expect(walker.now().speed).toBeCloseTo(MAX_SPEED);
  wait((once - 1.1) * 1000 + 50);
  expect(walker.arrive()).toEqual({ target: null });
});
