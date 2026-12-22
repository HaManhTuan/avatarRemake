import { expect, test } from 'vitest';
import type { Save } from '../../src/core/save.ts';
import { createSession } from '../../src/platform/session.ts';
import type { WriteResult } from '../../src/platform/saveStore.ts';
import { startGame } from '../support/game.ts';

function setup(result: WriteResult = 'ok') {
  const written: Save[] = [];
  const states: boolean[] = [];
  const { game, wait } = startGame({ start: { kind: 'empty', carry: null } });
  const session = createSession({ game, store: { write: (s) => (written.push(s), result) }, onSaveState: (ok) => states.push(ok) });
  const create = () => session.send({ type: 'createProfile', name: 'Bờm', gender: 'male', outfitId: 'male1' });
  return { session, written, states, create, wait };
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
  expect(session.send({ type: 'walkTo', to: 'gate_lake_eco' })).toEqual([]);
  session.flush();
  expect(written).toHaveLength(1);
  expect(session.view().scene).toBe('village');
});
