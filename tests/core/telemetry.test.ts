import { describe, expect, test } from 'vitest';
import { createGame, type GameStart } from '../../src/core/game.ts';
import { dayOf } from '../../src/core/clock.ts';
import type { DayStats, Save } from '../../src/core/save.ts';
import { summaryOf } from '../../src/core/telemetry.ts';
import { newSave } from '../support/game.ts';

const MIN = 60_000;
const at = (day: number, hour = 12, minute = 0) => new Date(2026, 11, day, hour, minute).getTime();
/** Game có hai đồng hồ cùng trôi; `leave` là đóng trang một lúc rồi mở lại từ bản vừa lưu. */
function play(options: { wall?: number; start?: GameStart; change?: (s: Save) => void } = {}) {
  const clock = { mono: 0, wall: options.wall ?? at(22) };
  const open = (start: GameStart) => createGame({ start, clock: { mono: () => clock.mono, wall: () => clock.wall }, rng: () => 0.5 });
  let game = open(options.start ?? { kind: 'save', save: newSave((s) => ((s.location.sceneId = 'lake_eco'), options.change?.(s))) });
  /** Trôi từng giây, như khung hình đang chạy. */
  const run = (ms: number) => Array.from({ length: ms / 1000 }, () => ((clock.mono += 1000), (clock.wall += 1000), game.tick().persist));
  const act = () => game.dispatch({ type: 'userActive' });
  const leave = (ms: number) => {
    const save = game.snapshot()!;
    clock.wall += ms;
    clock.mono = 0;
    game = open({ kind: 'save', save });
  };
  const day = (d = 22): DayStats => game.snapshot()!.telemetry.days[`2026-12-${d}`] ?? { sessions: 0, activeSeconds: 0, casts: 0 };
  const show = (visible: boolean) => game.dispatch({ type: 'visibilityChanged', visible });
  return { clock, run, act, leave, day, show, get game() { return game; } };
}

describe('đếm phiên và giờ chơi (BR18)', () => {
  test('TC-T19.2 (AC-FR25.2): mở game rồi bỏ đó 30 phút thì cộng không quá 2 phút', () => {
    const p = play();
    p.act();
    p.run(30 * MIN);
    expect(p.day()).toMatchObject({ sessions: 1, activeSeconds: 120 });
  });
  test('mở game mà chưa thao tác gì thì chưa có phiên nào', () => {
    const p = play();
    p.run(5 * MIN);
    expect(p.game.snapshot()!.telemetry.days).toEqual({});
  });
  test('TC-T19.3 (AC-FR25.3): F5 ba lần, hay đóng 10 phút rồi mở lại, vẫn là 1 phiên', () => {
    const p = play();
    p.act();
    for (const away of [500, 500, 500, 10 * MIN]) {
      p.run(10_000);
      p.leave(away);
      p.act();
    }
    expect(p.day()).toMatchObject({ sessions: 1, activeSeconds: 40 });
  });
  test('F5 xong chưa bấm gì thì vẫn cộng tiếp trong 2 phút kể từ thao tác cuối', () => {
    const p = play();
    p.act();
    p.run(30_000);
    p.leave(1000);
    p.run(5 * MIN);
    expect(p.day().activeSeconds).toBeCloseTo(119, 5);
  });
  test('TC-T19.11: nghỉ tay 29 phút vẫn 1 phiên, 31 phút thì sang phiên 2', () => {
    const p = play();
    p.act();
    p.run(29 * MIN);
    p.act();
    expect(p.day().sessions).toBe(1);
    p.run(31 * MIN);
    p.act();
    expect(p.day().sessions).toBe(2);
  });
  test('TC-T19.12: phiên 23:50 tới 0:20 thuộc trọn về ngày bắt đầu', () => {
    const p = play({ wall: at(22, 23, 50) });
    for (let i = 0; i < 30; i++) p.act(), p.run(MIN);
    expect(p.day(22)).toMatchObject({ sessions: 1, activeSeconds: 1800 });
    expect(p.day(23)).toMatchObject({ sessions: 0, activeSeconds: 0 });
  });
  test('TC-T19.8: tab ẩn 60 giây thì 60 giây đó không được cộng', () => {
    const p = play();
    p.act();
    p.run(10_000);
    p.show(false);
    p.clock.mono += MIN;
    p.clock.wall += MIN;
    p.show(true);
    p.run(10_000);
    expect(p.day().activeSeconds).toBe(20);
  });
  test('TC-T19.5: chơi 40 giây thì lưu ở giây 15 và 30', () => {
    const p = play();
    expect(p.act().persist).toBe(true);
    const saved = p.run(40_000).flatMap((persist, i) => (persist ? [i + 1] : []));
    expect(saved).toEqual([15, 30]);
  });
  test('TC-T19.14: ở màn tạo nhân vật 60 giây không được cộng; tạo xong là bắt đầu phiên', () => {
    const p = play({ start: { kind: 'empty', carry: null } });
    p.act();
    p.run(MIN);
    p.game.dispatch({ type: 'createProfile', name: 'Bờm', gender: 'male', outfitId: 'male1' });
    expect(p.day()).toMatchObject({ sessions: 1, activeSeconds: 0 });
    p.run(5000);
    expect(p.day().activeSeconds).toBe(5);
  });
  test('TC-T19.13: không quăng câu thì ngày đó không tính là ngày chơi', () => {
    const p = play();
    p.act();
    p.run(MIN);
    expect(p.game.view().stats.summary.all).toMatchObject({ sessions: 1, playDays: 0 });
    p.game.dispatch({ type: 'walkTo', to: { x: 240, y: 143 } });
    p.run(MIN);
    p.game.dispatch({ type: 'cast' });
    expect(p.day().casts).toBe(1);
    expect(p.game.view().stats.summary.all).toMatchObject({ sessions: 1, playDays: 1 });
  });
  test('chỉnh giờ máy lùi lại thì không mở phiên mới, không cộng số âm', () => {
    const p = play();
    p.act();
    p.run(10_000);
    p.clock.wall -= 60 * MIN;
    p.act();
    p.run(5000);
    expect(p.day()).toMatchObject({ sessions: 1, activeSeconds: 15 });
  });
});

describe('tính số liệu', () => {
  const day = (sessions: number, minutes: number, casts = 5): DayStats => ({ sessions, activeSeconds: minutes * 60, casts });
  test('TC-T19.1 (AC-FR25.1): 4 phiên, 72 phút, 3 ngày', () => {
    const { all, first14 } = summaryOf({ '2026-12-20': day(2, 30), '2026-12-21': day(1, 20), '2026-12-22': day(1, 22) });
    expect(all).toEqual({ sessions: 4, minutesPerSession: 18, playDays: 3 });
    expect(first14).toEqual(all);
  });
  test('TC-T19.4 (AC-FR25.4): chơi từ 20 ngày trước thì 14 ngày đầu có số riêng', () => {
    const start = at(1);
    const days = Object.fromEntries([0, 5, 13, 14, 20].map((n) => [dayOf(start + n * 24 * 60 * MIN), day(1, 10 * (n + 1))]));
    const { all, first14, from } = summaryOf(days);
    expect(from).toBe('2026-12-01');
    expect(all).toMatchObject({ sessions: 5, playDays: 5 });
    expect(first14).toEqual({ sessions: 3, minutesPerSession: (10 + 60 + 140) / 3, playDays: 3 });
  });
  test('14 ngày đầu tính từ ngày đầu tiên có quăng câu', () => {
    expect(summaryOf({ '2026-12-01': day(1, 1, 0), '2026-12-10': day(1, 9) })).toMatchObject({ from: '2026-12-10', first14: { sessions: 1, minutesPerSession: 9, playDays: 1 } });
  });
  test('phiên mở trước nửa đêm, quăng câu sau nửa đêm thì vẫn được tính vào 14 ngày đầu', () => {
    const { first14, from } = summaryOf({ '2026-12-20': day(1, 30, 0), '2026-12-21': day(0, 10) });
    expect(from).toBe('2026-12-21');
    expect(first14).toEqual({ sessions: 1, minutesPerSession: 40, playDays: 1 });
  });
  test('chưa có gì thì mọi số là 0', () => {
    expect(summaryOf({})).toEqual({ from: null, all: { sessions: 0, minutesPerSession: 0, playDays: 0 }, first14: { sessions: 0, minutesPerSession: 0, playDays: 0 } });
  });
});
