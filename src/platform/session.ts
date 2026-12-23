import type { Game } from '../core/game.ts';
import { carryForReset } from '../core/reset.ts';
import type { Command, GameEvent, Outcome } from '../core/types.ts';
import { createAutosave } from './autosave.ts';
import type { SaveStore } from './saveStore.ts';

export interface SessionOptions {
  game: Game;
  store: Pick<SaveStore, 'write' | 'reset' | 'lost'>;
  /** `false` khi ghi không được, `true` khi ghi lại được. */
  onSaveState: (ok: boolean) => void;
  /** Tab khác đã mở game: phiên này đã dừng hẳn. Gọi đúng một lần. */
  onLost: () => void;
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
  /** Chơi lại từ đầu. `ok` là false khi không ghi được phần giữ lại: ván đang chơi không đổi gì. */
  reset(): { ok: boolean; events: GameEvent[] };
  /** Xem tab khác có vừa mở game không; có thì dừng. */
  checkOwner(): void;
  /** Dừng hẳn (sau lỗi): không chạy, không ghi nữa, để trạng thái dở không đè bản lưu tốt. */
  stop(): void;
  readonly stopped: boolean;
}

export function createSession({ game, store, onSaveState, onLost }: SessionOptions): Session {
  let stopped = false;
  const autosave = createAutosave(game, store, (result) => (result === 'lostOwnership' ? lose() : onSaveState(result === 'ok')));
  function stop(): void {
    stopped = true;
    autosave.stop();
  }
  function lose(): void {
    if (stopped) return;
    stop();
    onLost();
  }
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
    reset() {
      // xử lý mốc giờ trước (ví dụ vừa qua 0 giờ), để phần giữ lại trên đĩa khớp với phần Game giữ
      const due = apply(() => game.tick());
      const save = game.snapshot();
      if (stopped || !save || !game.view().can({ type: 'reset' }).ok) return { ok: false, events: due };
      // ghi được rồi mới bỏ ván: ván đang chơi có thể mới hơn bản trên đĩa
      const result = store.reset(carryForReset(save));
      if (result === 'lostOwnership') lose();
      return result === 'ok' ? { ok: true, events: [...due, ...apply(() => game.dispatch({ type: 'reset' }))] } : { ok: false, events: due };
    },
    checkOwner: () => void (store.lost() && lose()),
    stop,
    get stopped() {
      return stopped;
    },
  };
}
