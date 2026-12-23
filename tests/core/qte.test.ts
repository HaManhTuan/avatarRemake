import { describe, expect, test } from 'vitest';
import type { Arrow } from '../../src/core/types.ts';
import { arrows, pressKey, type Qte } from '../../src/core/qte.ts';
import { seededRng } from '../../src/core/rng.ts';
import { turnGame } from '../support/turn.ts';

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

describe('phím lên/xuống bị trễ khi đói hoặc mệt (BR12)', () => {
  const tired = () => turnGame((s) => (s.stats.stamina = 24));

  test('TC-T8.1 (AC-FR9.1): ↑ được ghi nhận sau 180–320 ms, có cờ cảnh báo', () => {
    for (const [roll, delay] of [[0, 180], [0.999999, 320]] as const) {
      const t = tired();
      t.hook();
      expect(t.qte()).toMatchObject({ slowed: true, index: 0 });
      t.rng.value = roll;
      expect(t.press('up').events).toEqual([]);
      t.wait(delay - 1);
      expect(t.qte().index).toBe(0);
      expect(t.wait(1).events).toEqual([{ type: 'keyAccepted', key: 'up' }]);
      expect(t.qte().index).toBe(1);
    }
  });

  test('TC-T8.2 (AC-FR9.2): ↑ rồi ← cách 50 ms thì ghi nhận đúng thứ tự, không tính sai', () => {
    const t = turnGame((s) => (s.stats.hunger = 24));
    t.hook([0, 0.6]);
    expect(t.qte().keys.slice(0, 2)).toEqual(['up', 'left']);
    t.press('up'); // trễ 250 ms
    t.wait(50);
    expect(t.press('left').events).toEqual([]);
    expect(t.qte().index).toBe(0);
    expect(t.wait(200).events).toEqual([{ type: 'keyAccepted', key: 'up' }, { type: 'keyAccepted', key: 'left' }]);
    expect(t.qte()).toMatchObject({ index: 2, mistakes: 0 });
  });

  test('trái/phải không trễ khi không có phím nào đang chờ', () => {
    const t = tired();
    t.hook([0.6]);
    expect(t.press('left').events).toEqual([{ type: 'keyAccepted', key: 'left' }]);
  });

  test('TC-T8.3 (AC-FR9.3): thể lực 25 và độ no 25 thì không trễ', () => {
    const t = turnGame((s) => (s.stats = { stamina: 25, hunger: 25 }));
    t.hook();
    expect(t.qte().slowed).toBe(false);
    expect(t.press('up').events).toEqual([{ type: 'keyAccepted', key: 'up' }]);
  });

  test('TC-T8.4 (AC-FR9.4): phím cuối bấm khi còn 100 ms thì thua', () => {
    const t = turnGame((s) => (s.stats.stamina = 20));
    t.hook();
    for (const _ of t.qte().keys.slice(1)) (t.press('up'), t.wait(250));
    expect(t.qte().index).toBe(t.qte().keys.length - 1);
    t.wait(t.qte().leftMs - 100);
    t.press('up');
    t.wait(1000);
    expect(t.game.view().result).toEqual({ outcome: 'lost' });
  });

  test('phím cuối được ghi nhận kịp giờ thì thắng, và ghi bản lưu', () => {
    const t = tired();
    t.hook();
    const count = t.qte().keys.length;
    for (let i = 1; i < count; i++) (t.press('up'), t.wait(250));
    t.press('up');
    expect(t.wait(250).persist).toBe(true);
    expect(t.game.view().result?.outcome).toBe('won');
  });
});
