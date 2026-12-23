import { describe, expect, test } from 'vitest';
import { carryForReset } from '../../src/core/reset.ts';
import { carryOf, createSave } from '../../src/core/save.ts';
import { createAutosave } from '../../src/platform/autosave.ts';
import { createSaveStore, KEYS } from '../../src/platform/saveStore.ts';

class FakeStorage {
  data = new Map<string, string>();
  full = false;
  getItem = (k: string) => this.data.get(k) ?? null;
  setItem = (k: string, v: string) => {
    if (this.full) throw new DOMException('hết chỗ', 'QuotaExceededError');
    this.data.set(k, v);
  };
  removeItem = (k: string) => void this.data.delete(k);
}
const setup = (init: Record<string, string> = {}) => {
  const storage = new FakeStorage();
  for (const [k, v] of Object.entries(init)) storage.data.set(k, v);
  return { storage, store: createSaveStore(() => storage) };
};
const save = () => createSave({ name: 'Bờm', gender: 'male', outfitId: 'male1' });

test('chưa có gì thì trả empty và chỉ ghi khóa chủ sở hữu', () => {
  const { storage, store } = setup();
  expect(store.open()).toEqual({ kind: 'empty', carry: null });
  expect([...storage.data.keys()]).toEqual([KEYS.owner]);
});

test('ghi rồi mở lại được đúng bản lưu', () => {
  const { storage, store } = setup();
  store.open();
  expect(store.write(save())).toBe('ok');
  expect(createSaveStore(() => storage).open()).toEqual({ kind: 'loaded', save: save() });
});

test('TC-T4.3: bản lưu hỏng thì giữ nguyên văn ở khóa khác', () => {
  const { storage, store } = setup({ [KEYS.save]: '{"version":1,' });
  expect(store.open()).toEqual({ kind: 'corrupt', backedUp: true });
  expect(storage.data.get(KEYS.backup)).toBe('{"version":1,');
  expect(storage.data.get(KEYS.save)).toBe('{"version":1,');
});

test('bản lưu hỏng mà hết chỗ thì không nói là đã giữ bản sao', () => {
  const { storage, store } = setup({ [KEYS.save]: 'hỏng' });
  storage.full = true;
  expect(store.open()).toEqual({ kind: 'corrupt', backedUp: false });
});

describe('TC-T4.4, TC-T4.10: localStorage bị chặn', () => {
  test.each([
    ['ném lỗi khi lấy localStorage', () => { throw new DOMException('chặn', 'SecurityError'); }],
    ['ghi thử không được', () => Object.assign(new FakeStorage(), { full: true })],
  ])('%s', (_, get) => {
    const store = createSaveStore(get);
    expect(store.open()).toEqual({ kind: 'memoryOnly' });
    expect(store.write(save())).toBe('ok');
    expect(store.reset(carryOf(save()))).toBe('ok');
  });
});

test('bộ nhớ đầy nhưng đã có bản lưu thì vẫn mở được bản lưu', () => {
  const { storage, store } = setup({ [KEYS.save]: JSON.stringify(save()) });
  storage.full = true;
  expect(store.open()).toEqual({ kind: 'loaded', save: save() });
  expect(store.write(save())).toBe('failed');
});

describe('TC-T4.9: phần giữ lại', () => {
  const carry = { ...carryOf(save()), settings: { muted: true, guideSeen: false } };

  test('được trả khi mở; chỉ bị xóa sau khi ghi bản lưu mới thành công', () => {
    const { storage, store } = setup({ [KEYS.carry]: JSON.stringify(carry) });
    expect(store.open()).toEqual({ kind: 'empty', carry });
    storage.full = true;
    expect(store.write(save())).toBe('failed');
    expect(storage.data.has(KEYS.carry)).toBe(true);
    storage.full = false;
    expect(store.write(save())).toBe('ok');
    expect(storage.data.has(KEYS.carry)).toBe(false);
  });

  test('hỏng thì bỏ qua', () => {
    expect(setup({ [KEYS.carry]: '{"quests":1}' }).store.open()).toEqual({ kind: 'empty', carry: null });
  });

  test('còn cả bản lưu thì dùng bản lưu và xóa phần giữ lại', () => {
    const { storage, store } = setup({ [KEYS.save]: JSON.stringify(save()), [KEYS.carry]: JSON.stringify(carry) });
    expect(store.open().kind).toBe('loaded');
    expect(storage.data.has(KEYS.carry)).toBe(false);
  });
});

test('TC-T4.8: hết chỗ khi đang chơi thì báo, Xu vẫn cộng; lần sau ghi được thì thôi báo', () => {
  const { storage, store } = setup();
  store.open();
  const playing = save();
  const states: boolean[] = [];
  const autosave = createAutosave({ snapshot: () => playing }, store, (r) => states.push(r === 'ok'));
  autosave.after({ events: [], persist: true });
  storage.full = true;
  playing.currency.xu += 42;
  autosave.after({ events: [], persist: true });
  expect(playing.currency.xu).toBe(542);
  storage.full = false;
  autosave.after({ events: [], persist: true });
  expect(states).toEqual([true, false, true]);
  expect(JSON.parse(storage.data.get(KEYS.save)!).currency.xu).toBe(542);
});

test('không có cờ persist hoặc chưa có nhân vật thì không ghi', () => {
  const { storage, store } = setup();
  store.open();
  createAutosave({ snapshot: save }, store, () => {}).after({ events: [], persist: false });
  createAutosave({ snapshot: () => null }, store, () => {}).flush();
  expect([...storage.data.keys()]).toEqual([KEYS.owner]);
});

test('TC-T4.11: dừng tự lưu rồi thì không lần ghi nào chạm tới bản lưu nữa', () => {
  const { storage, store } = setup();
  store.open();
  const playing = save();
  const autosave = createAutosave({ snapshot: () => playing }, store, () => {});
  autosave.flush();
  autosave.stop();
  playing.currency.xu = 1;
  autosave.flush();
  autosave.after({ events: [], persist: true });
  expect(JSON.parse(storage.data.get(KEYS.save)!)).toEqual(save());
});

describe('chỉ một tab được chơi (FR21)', () => {
  test('TC-T14.1, TC-T14.2: tab mở sau chiếm quyền, tab cũ không ghi được nữa', () => {
    const { storage, store: a } = setup();
    a.open();
    a.write(save());
    const b = createSaveStore(() => storage);
    expect(b.open()).toEqual({ kind: 'loaded', save: save() });
    expect([a.lost(), b.lost()]).toEqual([true, false]);
    const rich = { ...save(), currency: { xu: 1 } };
    expect(a.write(rich)).toBe('lostOwnership');
    expect(a.reset(carryOf(rich))).toBe('lostOwnership');
    expect(JSON.parse(storage.data.get(KEYS.save)!)).toEqual(save());
    expect(b.write(rich)).toBe('ok');
  });

  test('TC-T14.10: hết chỗ nên không ghi được khóa thì vẫn mở được, không báo tab khác', () => {
    const { storage, store } = setup({ [KEYS.save]: JSON.stringify(save()), [KEYS.owner]: 'tab đã đóng' });
    storage.full = true;
    expect(store.open()).toEqual({ kind: 'loaded', save: save() });
    expect(store.lost()).toBe(false);
    expect(store.write(save())).toBe('failed');
    // có chỗ lại thì chiếm được khóa và ghi bình thường
    storage.full = false;
    expect(store.write(save())).toBe('ok');
    expect(store.lost()).toBe(false);
  });

  test('không chiếm được khóa mà tab khác chiếm thì vẫn nhận ra', () => {
    const { storage, store } = setup({ [KEYS.save]: JSON.stringify(save()) });
    storage.full = true;
    store.open();
    storage.data.set(KEYS.owner, 'tab khác');
    expect(store.write(save())).toBe('lostOwnership');
  });

  test('người chơi xóa dữ liệu trang thì chiếm lại, không báo tab khác', () => {
    const { storage, store } = setup();
    store.open();
    storage.data.clear();
    expect(store.lost()).toBe(false);
    expect(store.write(save())).toBe('ok');
    expect(createSaveStore(() => storage).open().kind).toBe('loaded');
  });
});

test('TC-T14.8: ghi phần giữ lại không được thì bản lưu cũ còn nguyên', () => {
  const { storage, store } = setup();
  store.open();
  store.write(save());
  storage.full = true;
  expect(store.reset(carryForReset(save()))).toBe('failed');
  expect(JSON.parse(storage.data.get(KEYS.save)!)).toEqual(save());
});
