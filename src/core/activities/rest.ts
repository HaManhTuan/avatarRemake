import type { Clock } from '../clock.ts';
import { STAT_MAX } from '../data/limits.ts';
import type { Outcome } from '../types.ts';
import { type Activity, nothing, type State } from './activity.ts';

/** FR17: ngồi gốc cây thì cứ mỗi nhịp hồi chừng này. */
const BEAT_MS = 3000;
const [STAMINA, HUNGER] = [2, 1];

/** Ngồi nghỉ ở gốc cây. Chỉ đếm giờ khi tab đang hiện. */
export function rest(state: State, clock: Pick<Clock, 'mono'>): Activity {
  /** Cộng phần giờ vừa trôi qua vào nhịp đang dở, rồi hồi theo số nhịp đã đủ. */
  function tick(): Outcome {
    const { save, rest, hidden } = state;
    if (!save || !rest || hidden) return nothing();
    const now = clock.mono();
    rest.counted += now - (rest.since ?? now);
    rest.since = now;
    const beats = Math.floor(rest.counted / BEAT_MS);
    rest.counted -= beats * BEAT_MS;
    const { stamina, hunger } = save.stats;
    save.stats = { stamina: Math.min(STAT_MAX, stamina + beats * STAMINA), hunger: Math.min(STAT_MAX, hunger + beats * HUNGER) };
    const changed = save.stats.stamina !== stamina || save.stats.hunger !== hunger;
    return changed ? { events: [{ type: 'statsChanged' }], persist: true } : nothing();
  }

  return {
    rules: {
      visibilityChanged: {
        can: () => ({ ok: true }),
        run({ visible }) {
          state.hidden = !visible;
          // lúc ẩn không tính; quay lại thì đếm tiếp từ bây giờ
          if (state.rest) state.rest.since = visible ? clock.mono() : null;
          return nothing();
        },
      },
    },
    tick,
  };
}
