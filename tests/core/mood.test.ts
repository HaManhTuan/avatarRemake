import { describe, expect, test } from 'vitest';
import { moodOf } from '../../src/core/mood.ts';
import { turnGame } from '../support/turn.ts';

const fine = { stamina: 80, hunger: 80 };
const tired = { stamina: 20, hunger: 80 };

describe('biểu cảm và bong bóng (BR13)', () => {
  test('TC-T8.5 (AC-FR11.1): chờ quá 2,5 giây thì ngáp, bong bóng Zzz', () => {
    const t = turnGame((s) => (s.stats = { ...fine }));
    t.rng.value = 0.999;
    t.game.dispatch({ type: 'cast' });
    t.wait(2500);
    expect(t.game.view().mood).toEqual({ expression: 'IDLE_NORMAL', bubble: null });
    t.wait(1);
    expect(t.game.view().mood).toEqual({ expression: 'IDLE_YAWN', bubble: 'zzz' });
  });

  test('TC-T8.6 (AC-FR11.2): thể lực 20, cá cắn thì giật mình "!"', () => {
    const t = turnGame((s) => (s.stats = { ...tired }));
    t.bite();
    expect(t.game.view().mood).toEqual({ expression: 'BITE_SHOCK', bubble: 'bite' });
  });

  test('TC-T8.7 (AC-FR11.3): thắng thì vui, thua thì buồn, 1,5 giây rồi về nền', () => {
    for (const [won, expected] of [
      [true, { expression: 'CATCH_HAPPY', bubble: 'happy' }],
      [false, { expression: 'CATCH_FAIL', bubble: 'sad' }],
    ] as const) {
      const t = turnGame((s) => (s.stats = { ...fine }));
      t.hook();
      const count = t.qte().keys.length;
      for (let i = 0; i < (won ? count : 3); i++) t.press(won ? 'up' : 'down');
      t.wait(1499);
      expect(t.game.view().mood).toEqual(expected);
      t.wait(1);
      expect(t.game.view().mood).toEqual({ expression: 'IDLE_NORMAL', bubble: null });
    }
  });

  test('kết quả lượt câu và cái ngáp đứng trên mệt/đói', () => {
    expect(moodOf({ stats: tired, resting: false, turn: { phase: 'result', outcome: 'won' } }).expression).toBe('CATCH_HAPPY');
    expect(moodOf({ stats: tired, resting: false, turn: { phase: 'waiting', waitedMs: 2501 } }).expression).toBe('IDLE_YAWN');
  });

  test.each([
    [{ stamina: 80, hunger: 80 }, 'IDLE_NORMAL', null],
    [{ stamina: 80, hunger: 20 }, 'TIRED_HUNGRY', 'food'],
    [{ stamina: 20, hunger: 80 }, 'TIRED_HUNGRY', 'water'],
    [{ stamina: 20, hunger: 20 }, 'TIRED_HUNGRY', 'food'],
    [{ stamina: 25, hunger: 25 }, 'IDLE_NORMAL', null],
  ])('TC-T8.8 (AC-FR11.4): đứng trên cầu với %o', (stats, expression, bubble) => {
    const t = turnGame((s) => (s.stats = stats));
    expect(t.game.view().mood).toEqual({ expression, bubble });
  });

  test('TC-T8.9 (AC-FR11.5): đang nghỉ thì nhắm mắt ngồi nghỉ, không hiện mệt', () => {
    expect(moodOf({ stats: tired, resting: true, turn: null })).toEqual({ expression: 'RESTING_TREE', bubble: 'zzz' });
  });

  test('TC-T8.10: thể lực 20 đang đi thì vẫn mặt mệt, bong bóng 💧', () => {
    const t = turnGame((s) => (s.stats = { ...tired }));
    t.game.dispatch({ type: 'walkTo', to: { x: 60, y: 225 } });
    t.wait(100);
    expect(t.game.view().phase).toBe('walking');
    expect(t.game.view().mood).toEqual({ expression: 'TIRED_HUNGRY', bubble: 'water' });
  });
});
