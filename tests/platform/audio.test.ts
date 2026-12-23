import { describe, expect, test } from 'vitest';
import type { GameEvent } from '../../src/core/types.ts';
import { type AudioContextLike, createAudio, soundOf } from '../../src/platform/audio.ts';
import { turnGame } from '../support/turn.ts';

/** AudioContext giả, ghi lại từng nốt đã phát. */
function fake() {
  const notes: { from: number; to: number; at: number }[] = [];
  const seen = { resumed: 0, made: 0 };
  const make = (): AudioContextLike => {
    seen.made++;
    return {
      currentTime: 1,
      state: 'suspended',
      destination: {},
      resume: () => (seen.resumed++, Promise.resolve()),
      createGain: () => ({ gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (to: unknown) => to }),
      createOscillator: () => {
        const note = { from: 0, to: 0, at: 0 };
        return {
          type: 'sine',
          frequency: { setValueAtTime: (f: number) => void (note.from = f), linearRampToValueAtTime() {}, exponentialRampToValueAtTime: (f: number) => void (note.to = f) },
          connect: (to: unknown) => to,
          start: (at: number) => ((note.at = at), notes.push(note)),
          stop() {},
        };
      },
    } as unknown as AudioContextLike;
  };
  return { make, notes, seen };
}
/** Phát các sự kiện như App làm, trả tên các tiếng. */
const sounds = (events: GameEvent[]) => events.flatMap((e) => soundOf(e)?.name ?? []);

describe('sự kiện nào ra tiếng nào', () => {
  test('TC-T18.1, TC-T18.3: quăng, cá cắn, bấm phím, trúng, hụt là năm tiếng khác nhau', () => {
    const t = turnGame();
    expect(sounds(t.game.dispatch({ type: 'cast' }).events)).toEqual(['cast']);
    let bite: GameEvent[] = [];
    while (t.game.view().phase === 'waiting') bite = t.wait(100).events;
    expect(sounds(bite)).toEqual(['bite']);
    t.rng.value = 0;
    expect(sounds(t.game.dispatch({ type: 'hook' }).events)).toEqual([]);
    const n = t.qte().keys.length;
    for (let i = 1; i < n; i++) expect(sounds(t.press('up').events)).toEqual(['key']);
    expect(sounds(t.press('up').events)).toEqual(['key', 'won']);
    expect(sounds([{ type: 'turnEnded', outcome: 'lost' }])).toEqual(['lost']);
    expect(sounds([{ type: 'turnEnded', outcome: 'missed' }])).toEqual(['lost']);
  });
  test('phím sai kêu trầm hơn phím đúng', () => {
    const wrong = soundOf({ type: 'keyWrong', key: 'up' })!;
    expect(wrong.name).toBe('key');
    expect(wrong.pitch).toBeLessThan(soundOf({ type: 'keyAccepted', key: 'up' })!.pitch);
  });
});

describe('phát tiếng', () => {
  test('mỗi tên một chuỗi nốt riêng', () => {
    const tunes = (['cast', 'bite', 'key', 'won', 'lost'] as const).map((name) => {
      const f = fake();
      const audio = createAudio(f.make);
      audio.unlock();
      audio.play(name);
      expect(f.notes.length).toBeGreaterThan(0);
      return JSON.stringify(f.notes);
    });
    expect(new Set(tunes).size).toBe(5);
  });
  test('chỉ mở loa sau thao tác đầu tiên, chỉ một lần', () => {
    const f = fake();
    const audio = createAudio(f.make);
    audio.play('bite');
    expect(f.seen.made).toBe(0);
    audio.unlock();
    audio.unlock();
    expect(f.seen.made).toBe(1);
    expect(f.seen.resumed).toBeGreaterThan(0);
  });
  test('TC-T18.2: đang tắt tiếng thì không phát nốt nào, bật lại thì phát', () => {
    const f = fake();
    const audio = createAudio(f.make);
    audio.unlock();
    audio.setMuted(true);
    audio.play('bite');
    expect(f.notes).toEqual([]);
    audio.setMuted(false);
    audio.play('bite');
    expect(f.notes.length).toBeGreaterThan(0);
  });
  test('TC-T18.4: không có Web Audio, hoặc nó báo lỗi giữa chừng, thì im lặng', () => {
    for (const make of [() => null, () => { throw new Error('không có loa'); }, () => ({ ...fake().make(), createOscillator: () => { throw new Error('hỏng'); } }) as unknown as AudioContextLike]) {
      const audio = createAudio(make);
      expect(() => (audio.unlock(), audio.play('won'))).not.toThrow();
    }
  });
});
