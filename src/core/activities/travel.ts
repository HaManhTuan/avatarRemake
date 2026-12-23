import { SCENE_WIDTH, SCENES } from '../data/scenes.ts';
import { checkEntry, costOf, isFree } from '../lakes.ts';
import type { Save, SceneId } from '../save.ts';
import type { Outcome, TargetId } from '../types.ts';
import { resolveClick } from '../world.ts';
import { type Activity, nothing, type State } from './activity.ts';

/** Đi lại, tới nơi thì mở bảng của vật, và đi xe buýt giữa phố và các hồ. */
export function travel(state: State): Activity {
  const { walker } = state;

  function enterScene(save: Save, id: SceneId): Outcome {
    save.location.sceneId = id;
    walker.enter(SCENES[id]);
    state.panel = null;
    state.rest = null;
    return { events: [{ type: 'sceneChanged', scene: id }], persist: true };
  }

  /** Bến xe: ở phố thì mở bảng tuyến; ở hồ thì về phố, dùng vé lượt thì hỏi trước. */
  function boardBus(save: Save): Outcome {
    const here = save.location.sceneId;
    if (here !== 'village' && isFree(save, here)) return enterScene(save, 'village');
    state.panel = here === 'village' ? 'routes' : 'leave';
    return nothing();
  }

  function arrive(save: Save, target: TargetId | null): Outcome {
    switch (target) {
      case null:
        return nothing();
      case 'tree':
        state.rest = { counted: 0, since: null };
        // lưng dựa cây, mặt nhìn ra hồ
        walker.face(SCENE_WIDTH / 2);
        return nothing();
      case 'bus_stop':
        return boardBus(save);
      case 'quest_board':
        state.panel = 'quests';
        return nothing();
      default: {
        state.panel = target;
        // Quay về phía người bán, hoặc phía cửa tiệm khi không có người đứng ngoài.
        const { npcs, targets } = walker.scene();
        const [shop] = targets[target]!.hits;
        walker.face(npcs.find((n) => n.id === target)?.x ?? (shop!.x0 + shop!.x1) / 2);
        return nothing();
      }
    }
  }

  return {
    rules: {
      walkTo: {
        can({ to }) {
          if (state.turn) return { ok: false, reason: 'busy' };
          if (state.panel) return { ok: false, reason: 'panel_open' };
          return state.save && (typeof to !== 'string' || walker.has(to)) ? { ok: true } : { ok: false, reason: 'not_here' };
        },
        run({ to }) {
          // đang ngồi mà click lại gốc cây thì ngồi tiếp
          if (state.rest && (typeof to === 'string' ? to : resolveClick(walker.scene(), to).target) === 'tree') return nothing();
          state.rest = null;
          walker.go(to);
          return nothing();
        },
      },
      enterLake: {
        can: ({ lakeId, pay }) => (state.save && state.panel === 'routes' ? checkEntry(state.save, lakeId, pay) : { ok: false, reason: 'not_here' }),
        run({ lakeId, pay }) {
          const save = state.save!;
          const price = costOf(save, lakeId, pay);
          if (pay === 'forever' && !isFree(save, lakeId)) save.location.unlockedLakes.push(lakeId);
          save.currency.xu -= price;
          const { events, persist } = enterScene(save, lakeId);
          return { events: price ? [{ type: 'xuChanged', delta: -price }, ...events] : events, persist };
        },
      },
      leaveLake: {
        can: () => (state.save && state.panel === 'leave' ? { ok: true } : { ok: false, reason: 'not_here' }),
        run: () => enterScene(state.save!, 'village'),
      },
    },
    tick() {
      const due = state.save && walker.arrive();
      if (!due) return nothing();
      const { events, persist } = arrive(state.save!, due.target);
      return { events: [{ type: 'arrived', at: due.target }, ...events], persist };
    },
  };
}
