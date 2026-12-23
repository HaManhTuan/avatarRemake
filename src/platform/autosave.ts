import type { Game } from '../core/game.ts';
import type { Outcome } from '../core/types.ts';
import type { SaveStore, WriteResult } from './saveStore.ts';

/** Ghi bản lưu mỗi khi Game yêu cầu. `onResult` nhận kết quả mỗi lần ghi; ghi không được thì lần đổi kế tiếp thử lại. `stop` là hẳn, để trạng thái dở sau lỗi không đè bản lưu tốt. */
export function createAutosave(game: Pick<Game, 'snapshot'>, store: Pick<SaveStore, 'write'>, onResult: (result: WriteResult) => void) {
  let stopped = false;
  function flush(): void {
    if (stopped) return;
    const save = game.snapshot();
    if (save) onResult(store.write(save));
  }
  return {
    flush,
    stop: () => void (stopped = true),
    after(outcome: Outcome): void {
      if (outcome.persist) flush();
    },
  };
}
