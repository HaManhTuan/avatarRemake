import type { Game } from '../core/game.ts';
import type { Command, GameEvent, Outcome } from '../core/types.ts';
import { createAutosave } from './autosave.ts';
import type { SaveStore } from './saveStore.ts';

export interface SessionOptions {
  game: Game;
  store: Pick<SaveStore, 'write'>;
  /** `false` khi ghi không được, `true` khi ghi lại được. */
  onSaveState: (ok: boolean) => void;
}

/** Một phiên chơi trên trang. Mọi thay đổi trạng thái đi qua đây nên không chỗ nào quên lưu. */
export interface Session {
  view: Game['view'];
  /** Chạy lệnh, ghi bản lưu nếu cần, trả về những gì vừa xảy ra. */
  send(command: Command): GameEvent[];
  /** Gọi mỗi khung hình để xử lý mốc giờ. */
  tick(): GameEvent[];
  /** Ghi ngay, dùng khi trang sắp bị ẩn hoặc đóng. */
  flush(): void;
  /** Dừng hẳn (sau lỗi): không chạy, không ghi nữa, để trạng thái dở không đè bản lưu tốt. */
  stop(): void;
  readonly stopped: boolean;
}

export function createSession({ game, store, onSaveState }: SessionOptions): Session {
  const autosave = createAutosave(game, store, onSaveState);
  let stopped = false;
  function apply(change: () => Outcome): GameEvent[] {
    if (stopped) return [];
    const outcome = change();
    autosave.after(outcome);
    return outcome.events;
  }
  return {
    view: () => game.view(),
    send: (command) => apply(() => game.dispatch(command)),
    tick: () => apply(() => game.tick()),
    flush: autosave.flush,
    stop() {
      stopped = true;
      autosave.stop();
    },
    get stopped() {
      return stopped;
    },
  };
}
