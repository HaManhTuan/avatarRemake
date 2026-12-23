import { type Clock, dayOf } from '../clock.ts';
import { advance, deedsOfCatch, rollQuests } from '../quests.ts';
import type { Rng } from '../rng.ts';
import type { GameEvent, Outcome } from '../types.ts';
import { type Activity, nothing, type State } from './activity.ts';

/** Nhiệm vụ hằng ngày: đổi việc khi sang ngày, đếm cá câu được và Xu bán cá. */
export function quests(state: State, clock: Pick<Clock, 'wall'>, rng: Rng): Activity {
  function newDay(): Outcome {
    const { save } = state;
    const date = dayOf(clock.wall());
    if (!save || save.quests.date === date) return nothing();
    save.quests = { date, items: rollQuests(save, rng), bonusPaid: false };
    return { events: [{ type: 'questsRolled' }], persist: true };
  }

  function count(event: GameEvent): GameEvent[] {
    const save = state.save!;
    if (event.type === 'turnEnded' && event.fish) return advance(save, deedsOfCatch(event.fish.speciesId, !!event.perfect));
    // chỉ bán cá mới làm Xu tăng; tiền thưởng nhiệm vụ không đi qua đây
    if (event.type === 'xuChanged' && event.delta > 0) return advance(save, { sell_xu: event.delta });
    return [];
  }

  return {
    rules: {},
    tick: newDay,
    after(happened) {
      if (!happened.some((e) => e.type === 'turnEnded' || e.type === 'xuChanged')) return nothing();
      // qua 0 giờ giữa lượt câu: đổi việc trước rồi mới tính con cá (EC5)
      const rolled = newDay();
      const events = [...rolled.events, ...happened.flatMap(count)];
      return { events, persist: events.length > 0 };
    },
  };
}
