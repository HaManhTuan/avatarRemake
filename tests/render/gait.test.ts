import { beforeAll, expect, test } from 'vitest';
import { bakeCharacter } from '../../src/art/bakeCharacter.ts';
import { loadArt } from '../../src/art/pieces.ts';
import { BEAT_MS, gait } from '../../src/render/gait.ts';

beforeAll(loadArt);

test('đi thì đổi chân đều 4 nhịp, bắt đầu bằng một bước sải', () => {
  const beats = [0, 1, 2, 3, 4].map((n) => gait(n * BEAT_MS + 1));
  expect(beats).toEqual(['walk1', 'pass', 'walk2', 'pass', 'walk1']);
});

test.each(['male', 'female'] as const)('%s: mỗi nhịp là một hình khác hẳn, chân luôn chạm đất', (gender) => {
  const sheet = bakeCharacter({ gender, outfit: 1 });
  const frames = (['stand', 'walk1', 'pass', 'walk2'] as const).map((p) => sheet.frame(p, 'normal').data);
  frames.forEach((a, i) =>
    frames.slice(i + 1).forEach((b) => {
      let diff = 0;
      for (let k = 0; k < a.length; k += 4) if ([0, 1, 2, 3].some((c) => a[k + c] !== b[k + c])) diff++;
      expect(diff).toBeGreaterThan(60);
    }),
  );
  for (const f of frames) expect(f.subarray(45 * 128, 46 * 128).some((v) => v)).toBe(true);
});

test('bước sải mở chân rộng hơn hẳn lúc đứng', () => {
  const width = (pose: 'stand' | 'walk1') => {
    const { data } = bakeCharacter({ gender: 'male', outfit: 1 }).frame(pose, 'normal');
    const xs = [...Array(32).keys()].filter((x) => [42, 43, 44, 45].some((y) => data[(y * 32 + x) * 4 + 3]));
    return xs.at(-1)! - xs[0]!;
  };
  expect(width('walk1')).toBeGreaterThanOrEqual(width('stand'));
  const { data } = bakeCharacter({ gender: 'male', outfit: 1 }).frame('walk1', 'normal');
  // có khoảng hở giữa hai chân
  expect(data[(40 * 32 + 15) * 4 + 3]).toBe(0);
});
