import { expect, test } from 'vitest';
import { skyAt } from '../../src/render/sky.ts';

test('TC-T26.1: bình minh, ban ngày, hoàng hôn và đêm theo giờ (BR20)', () => {
  expect(skyAt(6)).toMatchObject({ night: 0 });
  expect(skyAt(6).dusk).toBeGreaterThan(0.5);
  expect(skyAt(12)).toEqual({ dusk: 0, night: 0 });
  expect(skyAt(17.5)).toEqual({ dusk: 1, night: 0 });
  expect(skyAt(18.25)).toEqual({ dusk: 1, night: 0 });
  expect(skyAt(22)).toEqual({ dusk: 0, night: 1 });
  expect(skyAt(3)).toEqual({ dusk: 0, night: 1 });
});

test('TC-T26.2: mỗi phút trời đổi không quá 0,03, kể cả lúc qua 0 giờ', () => {
  for (let minute = 0; minute < 24 * 60; minute++) {
    const [a, b] = [skyAt(minute / 60), skyAt(((minute + 1) % (24 * 60)) / 60)];
    expect(Math.abs(b.dusk - a.dusk)).toBeLessThanOrEqual(0.03);
    expect(Math.abs(b.night - a.night)).toBeLessThanOrEqual(0.03);
  }
});
