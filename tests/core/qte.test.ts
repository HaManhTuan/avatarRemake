import { describe, expect, test } from 'vitest';
import type { Arrow } from '../../src/core/types.ts';
import { arrows, pressKey, type Qte } from '../../src/core/qte.ts';
import { seededRng } from '../../src/core/rng.ts';

const start = (keys: Arrow[] = ['up', 'left', 'down', 'right']): Qte => ({ keys, index: 0, mistakes: 0, totalMs: 4800 });
const press = (qte: Qte, ...keys: Arrow[]) => keys.map((k) => pressKey(qte, k)).at(-1);

describe('chuỗi mũi tên (BR10)', () => {
  test('đủ số phím của loài và dùng cả 4 hướng', () => {
    const keys = arrows(seededRng(1), 200);
    expect(keys).toHaveLength(200);
    expect(new Set(keys)).toEqual(new Set(['up', 'down', 'left', 'right']));
  });
  test('TC-T7.6: đúng cả chuỗi là thắng ngay', () => {
    const qte = start();
    expect(press(qte, 'up', 'left', 'down')).toBe('right');
    expect(pressKey(qte, 'right')).toBe('won');
  });
  test('TC-T7.7: sai lần đầu thì về phím 1, còn 2 lần sai', () => {
    const qte = start();
    press(qte, 'up', 'left');
    expect(pressKey(qte, 'up')).toBe('wrong');
    expect(qte).toMatchObject({ index: 0, mistakes: 1 });
  });
  test('TC-T7.8: sai lần 3 là thua', () => {
    const qte = start();
    expect(press(qte, 'down', 'down')).toBe('wrong');
    expect(pressKey(qte, 'down')).toBe('lost');
  });
});
