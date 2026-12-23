import { describe, expect, test } from 'vitest';
import { dayOf } from '../../src/core/clock.ts';
import { createGame, type GameStart } from '../../src/core/game.ts';
import { type Carry, createSave, type Save } from '../../src/core/save.ts';
import { turnGame } from '../support/turn.ts';

const clock = { mono: () => 0, wall: () => 0 };
const newGame = (start: GameStart = { kind: 'empty', carry: null }) => createGame({ start, clock, rng: () => 0.5 });
const create = (name: string) => ({ type: 'createProfile', name, gender: 'male', outfitId: 'male1' }) as const;

test('TC-T4.1: tên hợp lệ thì vào làng với đồ khởi đầu', () => {
  const g = newGame();
  expect(g.view()).toMatchObject({ phase: 'noProfile', player: null, hud: null });
  expect(g.snapshot()).toBeNull();

  expect(g.dispatch(create('Bờm_9x'))).toEqual({ events: [{ type: 'profileCreated' }], persist: true });
  expect(g.view()).toMatchObject({
    phase: 'free',
    scene: 'village',
    player: { name: 'Bờm_9x', gender: 'male', outfitId: 'male1' },
    hud: { xu: 500, stamina: 100, hunger: 100, durability: 30, maxDurability: 30, baitId: 'rice', baitCount: 10, basketCount: 0, sceneName: 'Phố' },
    gear: { equippedRodId: 'bamboo_old', baits: { rice: 10, worm: 2 } },
    bag: [],
    basket: [],
  });
  // tạo xong là vào phiên chơi đầu tiên (BR18)
  const telemetry = { days: { [dayOf(0)]: { sessions: 1, activeSeconds: 0, casts: 0 } }, lastInputAt: 0, sessionDay: dayOf(0) };
  expect(g.snapshot()).toEqual({ ...createSave({ name: 'Bờm_9x', gender: 'male', outfitId: 'male1' }), telemetry });
});

describe('TC-T4.2, TC-T4.6: kiểm tên theo BR1', () => {
  test.each([
    ['A', 'name_length'],
    [' A ', 'name_length'],
    ['', 'name_length'],
    ['Mười ba ký tự', 'name_length'],
    ['Bờm😀', 'name_chars'],
    ['Bờm\tTèo', 'name_chars'],
    ['<b>Bờm', 'name_chars'],
  ])('%j bị từ chối', (name, reason) => {
    const g = newGame();
    expect(g.view().can(create(name))).toEqual({ ok: false, reason });
    expect(g.dispatch(create(name))).toEqual({ events: [{ type: 'rejected', command: 'createProfile', reason }], persist: false });
    expect(g.snapshot()).toBeNull();
    expect(g.view().phase).toBe('noProfile');
  });

  test.each([
    ['  Bờm  ', 'Bờm'],
    ['Đỗ Thị Ổi 12', 'Đỗ Thị Ổi 12'],
    // chữ có dấu gõ rời (NFD) vẫn đếm là một ký tự
    ['Nguyễn Thị Ệ'.normalize('NFD'), 'Nguyễn Thị Ệ'],
  ])('%j được nhận là %j', (name, saved) => {
    const g = newGame();
    g.dispatch(create(name));
    expect(g.snapshot()?.profile.name).toBe(saved);
  });
});

test('mở bản lưu thì vào đúng cảnh; đã có nhân vật thì không tạo đè', () => {
  const save: Save = createSave({ name: 'Bống_8x', gender: 'female', outfitId: 'female2' });
  save.location.sceneId = 'lake_deep';
  save.currency.xu = 320;
  save.quests.date = dayOf(0);
  const g = newGame({ kind: 'save', save });
  expect(g.view()).toMatchObject({ phase: 'free', scene: 'lake_deep', player: { name: 'Bống_8x' }, hud: { xu: 320, sceneName: 'Hồ Mũi Đá' } });
  expect(g.dispatch(create('Bờm_9x'))).toEqual({ events: [], persist: false });
  expect(g.snapshot()).toEqual(save);
});

test('sửa bản chụp hoặc bản lưu gốc không làm đổi Game', () => {
  const save = createSave({ name: 'Bờm', gender: 'male', outfitId: 'male1' });
  const g = newGame({ kind: 'save', save });
  save.currency.xu = 1;
  g.snapshot()!.currency.xu = 2;
  expect(g.view().hud?.xu).toBe(500);
});

test('TC-T4.9: phần giữ lại được gộp vào bản lưu mới, hướng dẫn hiện lại', () => {
  const carry: Carry = {
    quests: { date: '2026-12-22', bonusPaid: false, items: [{ type: 'catch_any', target: 10, progress: 10, rewarded: true }] },
    telemetry: { days: { '2026-12-22': { sessions: 3, activeSeconds: 900, casts: 12 } }, lastInputAt: 5, sessionDay: '2026-12-22' },
    settings: { muted: true, guideSeen: true },
  };
  const g = newGame({ kind: 'empty', carry });
  g.dispatch(create('Bờm'));
  expect(g.snapshot()).toMatchObject({ quests: carry.quests, telemetry: { days: carry.telemetry.days }, settings: { muted: true, guideSeen: false }, currency: { xu: 500 } });
});

describe('T15: đổi bộ đồ', () => {
  const g = () => newGame({ kind: 'save', save: createSave({ name: 'Bờm', gender: 'male', outfitId: 'male1' }) });
  test('đổi được cả Nam/Nữ, bộ đồ phải đúng của Nam hoặc Nữ đang chọn', () => {
    const game = g();
    expect(game.view().can({ type: 'setLook', gender: 'female', outfitId: 'male2' })).toEqual({ ok: false, reason: 'no_such_item' });
    expect(game.dispatch({ type: 'setLook', gender: 'female', outfitId: 'female2' })).toMatchObject({ persist: true });
    expect(game.snapshot()!.profile).toEqual({ name: 'Bờm', gender: 'female', outfitId: 'female2' });
  });
  test('đang trong lượt câu thì chưa đổi được', () => {
    const { game } = turnGame();
    game.dispatch({ type: 'cast' });
    expect(game.view().can({ type: 'setLook', gender: 'male', outfitId: 'male2' })).toEqual({ ok: false, reason: 'busy' });
  });
});
