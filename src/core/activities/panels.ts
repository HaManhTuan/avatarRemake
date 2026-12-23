import type { PanelId } from '../types.ts';
import { type Activity, nothing, type State } from './activity.ts';

/** Các bảng chỉ mở khi đã đi tới nơi; còn lại mở được từ HUD ở bất cứ đâu. */
const ON_ARRIVAL: readonly PanelId[] = ['rod_shop', 'food_shop', 'fish_shop', 'routes', 'leave'];

export function panels(state: State): Activity {
  return {
    rules: {
      openPanel: {
        can({ panel }) {
          if (!state.save || ON_ARRIVAL.includes(panel)) return { ok: false, reason: 'not_here' };
          if (state.turn) return { ok: false, reason: 'busy' };
          return state.panel ? { ok: false, reason: 'panel_open' } : { ok: true };
        },
        run({ panel }) {
          state.walker.stop();
          state.panel = panel;
          return nothing();
        },
      },
      closePanel: {
        can: () => ({ ok: true }),
        run() {
          state.panel = null;
          return nothing();
        },
      },
    },
  };
}
