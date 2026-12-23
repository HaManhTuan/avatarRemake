import { expect, test } from 'vitest';
import { carryForReset } from '../../src/core/reset.ts';
import type { Carry, Save } from '../../src/core/save.ts';
import { createSession } from '../../src/platform/session.ts';
import type { WriteResult } from '../../src/platform/saveStore.ts';
import { startGame } from '../support/game.ts';

function setup(result: WriteResult = 'ok') {
  const written: Save[] = [];
  const resets: Carry[] = [];
  const states: boolean[] = [];
  const disk = { result, lost: false };
  const seen = { lost: 0 };
  const { game, wait } = startGame({ start: { kind: 'empty', carry: null } });
  const store = { write: (s: Save) => (written.push(s), disk.result), reset: (c: Carry) => (resets.push(c), disk.result), lost: () => disk.lost };
  const session = createSession({ game, store, onSaveState: (ok) => states.push(ok), onLost: () => seen.lost++ });
  const create = () => session.send({ type: 'createProfile', name: 'Bờm', gender: 'male', outfitId: 'male1' });
  return { session, written, resets, states, disk, seen, create, wait };
}

test('lệnh cần lưu thì ghi ngay và trả về sự kiện', () => {
  const { written, states, create } = setup();
  expect(create()).toEqual([{ type: 'profileCreated' }]);
  expect(written).toHaveLength(1);
  expect(states).toEqual([true]);
});

test('ghi không được thì báo', () => {
  const { states, create } = setup('failed');
  create();
  expect(states).toEqual([false]);
});

test('dừng rồi thì không chạy lệnh và không ghi', () => {
  const { session, written, create } = setup();
  create();
  session.stop();
  expect(session.stopped).toBe(true);
  expect(session.send({ type: 'walkTo', to: 'bus_stop' })).toEqual([]);
  session.flush();
  expect(written).toHaveLength(1);
  expect(session.view().scene).toBe('village');
});

test('TC-T14.2: ghi mà biết tab khác đã mở thì dừng hẳn, báo đúng một lần', () => {
  const { session, written, seen, disk, states, create } = setup();
  create();
  disk.result = 'lostOwnership';
  session.flush();
  expect([session.stopped, seen.lost]).toEqual([true, 1]);
  session.flush();
  session.checkOwner();
  expect(written).toHaveLength(2);
  expect(seen.lost).toBe(1);
  // đây không phải lỗi hết chỗ lưu
  expect(states).toEqual([true]);
});

test('TC-T14.2: tab khác vừa chiếm khóa thì dừng ngay, chưa cần ghi', () => {
  const { session, seen, disk } = setup();
  session.checkOwner();
  expect(session.stopped).toBe(false);
  disk.lost = true;
  session.checkOwner();
  expect([session.stopped, seen.lost]).toEqual([true, 1]);
});

test('chơi lại: ghi phần giữ lại trước rồi mới bỏ ván', () => {
  const { session, resets, written, create } = setup();
  create();
  session.tick();
  const carry = carryForReset(written.at(-1)!);
  const before = written.length;
  expect(session.reset()).toEqual({ ok: true, events: [{ type: 'resetDone', carry }] });
  expect(resets).toEqual([carry]);
  expect(session.view().phase).toBe('noProfile');
  session.flush();
  expect(written).toHaveLength(before);
});

test('TC-T14.9: không ghi được phần giữ lại thì ván đang chơi còn nguyên', () => {
  const { session, written, disk, create } = setup();
  create();
  session.tick();
  const onDisk = written.length;
  disk.result = 'failed';
  // ván đang chơi mới hơn bản trên đĩa
  session.send({ type: 'selectBait', baitId: 'worm' });
  expect(written[onDisk - 1]!.equipment.selectedBaitId).toBe('rice');
  expect(session.reset()).toEqual({ ok: false, events: [] });
  expect(session.view()).toMatchObject({ phase: 'free', hud: { xu: 500, baitId: 'worm' } });
  expect(session.stopped).toBe(false);
});
