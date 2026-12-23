import { type Carry, parseCarry, parseSave, type Save } from '../core/save.ts';

export const KEYS = {
  save: 'avatar_fishing_mvp_save_v1',
  backup: 'avatar_fishing_mvp_save_backup',
  carry: 'avatar_fishing_mvp_carry_v1',
  /** Mã của tab đang được chơi (FR21). */
  owner: 'avatar_fishing_mvp_owner',
} as const;

export type Opened =
  | { kind: 'loaded'; save: Save }
  | { kind: 'empty'; carry: Carry | null }
  /** `backedUp` là false khi hết chỗ để chép bản hỏng. */
  | { kind: 'corrupt'; backedUp: boolean }
  | { kind: 'memoryOnly' };
/** `lostOwnership` là tab khác đã mở game, tab này không được ghi nữa. */
export type WriteResult = 'ok' | 'failed' | 'lostOwnership';

export interface SaveStore {
  open(): Opened;
  write(save: Save): WriteResult;
  /** Bỏ bản lưu, chỉ giữ lại `carry` cho nhân vật kế tiếp. */
  reset(carry: Carry): WriteResult;
  /** Tab khác đã mở game sau tab này. */
  lost(): boolean;
}

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** `getStorage` là hàm vì chỉ việc đọc `window.localStorage` cũng có thể ném lỗi khi bị chặn. */
export function createSaveStore(getStorage: () => Store): SaveStore {
  let storage: Store | null = null;
  /** Mã của tab này. */
  const id = `${Date.now()}-${Math.random()}`;
  /** Mã nằm trong khóa lúc tab này mở: của mình, hoặc của tab cũ khi hết chỗ nên không ghi đè được. */
  let held: string | null = null;

  /** Ghi mã của mình vào khóa. Không ghi được thì nhớ mã đang có, để chỉ báo mất quyền khi nó đổi. */
  function claim(): boolean {
    const claimed = tryWrite((s) => s.setItem(KEYS.owner, id));
    held = storage!.getItem(KEYS.owner);
    return claimed;
  }
  /** Khóa bị xóa trống là do người chơi xóa dữ liệu trang, không phải tab khác. */
  function lost(): boolean {
    const now = storage?.getItem(KEYS.owner) ?? null;
    return now !== null && now !== held;
  }
  /** Kiểm quyền trước mỗi lần ghi, chiếm lại khóa nếu chưa có. */
  function guarded(work: () => WriteResult): WriteResult {
    if (!storage) return 'ok';
    if (lost()) return 'lostOwnership';
    if (storage.getItem(KEYS.owner) !== id && !claim()) return 'failed';
    return work();
  }

  function tryWrite(work: (s: Store) => void): boolean {
    try {
      work(storage!);
      return true;
    } catch {
      return false;
    }
  }

  return {
    open() {
      let rawSave: string | null;
      let rawCarry: string | null;
      try {
        storage = getStorage();
        // chiếm khóa trước rồi mới đọc, để tab cũ không kịp ghi đè sau khi mình đã đọc
        claim();
        rawSave = storage.getItem(KEYS.save);
        rawCarry = storage.getItem(KEYS.carry);
      } catch {
        storage = null;
        return { kind: 'memoryOnly' };
      }
      if (rawSave !== null) {
        const save = parseSave(rawSave);
        if (!save) return { kind: 'corrupt', backedUp: tryWrite((s) => s.setItem(KEYS.backup, rawSave)) };
        if (rawCarry !== null) tryWrite((s) => s.removeItem(KEYS.carry));
        return { kind: 'loaded', save };
      }
      const probe = `${KEYS.save}_probe`;
      if (!tryWrite((s) => (s.setItem(probe, '1'), s.removeItem(probe)))) {
        storage = null;
        return { kind: 'memoryOnly' };
      }
      return { kind: 'empty', carry: rawCarry === null ? null : parseCarry(rawCarry) };
    },

    lost,

    write: (save) =>
      guarded(() => {
        if (!tryWrite((s) => s.setItem(KEYS.save, JSON.stringify(save)))) return 'failed';
        tryWrite((s) => s.removeItem(KEYS.carry));
        return 'ok';
      }),

    reset: (carry) =>
      guarded(() => {
        const raw = JSON.stringify(carry);
        const kept = tryWrite((s) => {
          s.setItem(KEYS.carry, raw);
          if (s.getItem(KEYS.carry) !== raw) throw new Error('chưa ghi được phần giữ lại');
          s.removeItem(KEYS.save);
        });
        return kept ? 'ok' : 'failed';
      }),
  };
}
