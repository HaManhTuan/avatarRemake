import { type Clock, dayOf } from '../clock.ts';
import type { DayStats, Save } from '../save.ts';
import type { Outcome } from '../types.ts';
import { type Activity, nothing, type State } from './activity.ts';

/** BR18: im chừng này là hết phiên; chỉ cộng giờ trong chừng này kể từ thao tác cuối. */
const SESSION_GAP_MS = 30 * 60_000;
const ACTIVE_MS = 2 * 60_000;
/** Cứ chơi thêm chừng này thì ghi một lần. */
const SAVE_EVERY_MS = 15_000;

/** Đếm phiên, giờ chơi và lượt câu của từng ngày. Không gửi đi đâu. */
export function telemetry(state: State, clock: Clock): Activity {
  /** Đã xét giờ tới mốc này. */
  let since = clock.mono();
  /** Hết hạn cộng giờ, tính từ thao tác cuối. Mở lại trang thì hạn cũ vẫn còn. */
  let until = 0;
  let unsaved = 0;
  if (state.save) until = clock.mono() + Math.min(ACTIVE_MS, state.save.telemetry.lastInputAt + ACTIVE_MS - clock.wall());

  const dayIn = ({ telemetry: { days } }: Save, date: string): DayStats => (days[date] ??= { sessions: 0, activeSeconds: 0, casts: 0 });

  /** Người chơi vừa thao tác. */
  function touch(save: Save): Outcome {
    const { telemetry } = save;
    const now = clock.wall();
    const fresh = !telemetry.sessionDay || now - telemetry.lastInputAt >= SESSION_GAP_MS;
    if (fresh) {
      telemetry.sessionDay = dayOf(now);
      dayIn(save, telemetry.sessionDay).sessions++;
    }
    telemetry.lastInputAt = now;
    until = clock.mono() + ACTIVE_MS;
    return { events: [], persist: fresh };
  }

  return {
    rules: {
      userActive: {
        skip: () => !state.save,
        can: () => ({ ok: true }),
        run: () => touch(state.save!),
      },
    },
    tick() {
      const { save, hidden } = state;
      const now = clock.mono();
      const played = Math.max(0, Math.min(now, until) - since);
      since = now;
      if (!save || hidden || !played || !save.telemetry.sessionDay) return nothing();
      dayIn(save, save.telemetry.sessionDay).activeSeconds += played / 1000;
      unsaved += played;
      if (unsaved < SAVE_EVERY_MS) return nothing();
      unsaved = 0;
      return { events: [], persist: true };
    },
    after(happened) {
      const { save } = state;
      if (!save) return nothing();
      if (happened.some((e) => e.type === 'castStarted')) dayIn(save, dayOf(clock.wall())).casts++;
      return happened.some((e) => e.type === 'profileCreated') ? touch(save) : nothing();
    },
  };
}
