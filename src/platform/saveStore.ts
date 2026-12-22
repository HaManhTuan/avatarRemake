import { type Carry, parseCarry, parseSave, type Save } from '../core/save.ts';

export const KEYS = {
  save: 'avatar_fishing_mvp_save_v1',
  backup: 'avatar_fishing_mvp_save_backup',
  carry: 'avatar_fishing_mvp_carry_v1',
} as const;

export type Opened =
  | { kind: 'loaded'; save: Save }
  | { kind: 'empty'; carry: Carry | null }
  /** `backedUp` là false khi hết chỗ để chép bản hỏng. */
  | { kind: 'corrupt'; backedUp: boolean }
  | { kind: 'memoryOnly' };
export type WriteResult = 'ok' | 'failed';

export interface SaveStore {
  open(): Opened;
  write(save: Save): WriteResult;
  /** Bỏ bản lưu, chỉ giữ lại `carry` cho nhân vật kế tiếp. */
  reset(carry: Carry): WriteResult;
}

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** `getStorage` là hàm vì chỉ việc đọc `window.localStorage` cũng có thể ném lỗi khi bị chặn. */
export function createSaveStore(getStorage: () => Store): SaveStore {
  let storage: Store | null = null;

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

    write(save) {
      if (!storage) return 'ok';
      if (!tryWrite((s) => s.setItem(KEYS.save, JSON.stringify(save)))) return 'failed';
      tryWrite((s) => s.removeItem(KEYS.carry));
      return 'ok';
    },

    reset(carry) {
      if (!storage) return 'ok';
      const raw = JSON.stringify(carry);
      const kept = tryWrite((s) => {
        s.setItem(KEYS.carry, raw);
        if (s.getItem(KEYS.carry) !== raw) throw new Error('chưa ghi được phần giữ lại');
        s.removeItem(KEYS.save);
      });
      return kept ? 'ok' : 'failed';
    },
  };
}
