import type { LakeId } from '../data/lakes.ts';
import { SCENES } from '../data/scenes.ts';
import { checkEntry, isFree, priceOf } from '../lakes.ts';
import type { Save, SceneId } from '../save.ts';
import type { Outcome, TargetId } from '../types.ts';
import { type Activity, nothing, type State } from './activity.ts';

/** Đi lại, tới nơi thì mở bảng của vật, và chuyển cảnh qua cổng. */
export function travel(state: State): Activity {
  const { walker } = state;

  function enterScene(save: Save, id: SceneId): Outcome {
    save.location.sceneId = id;
    walker.enter(SCENES[id]);
    state.panel = null;
    return { events: [{ type: 'sceneChanged', scene: id }], persist: true };
  }

  function arrive(save: Save, target: TargetId | null): Outcome {
    switch (target) {
      case null:
      case 'tree':
        return nothing();
      case 'gate_village':
        return enterScene(save, 'village');
      case 'gate_lake_eco':
      case 'gate_lake_deep':
      case 'gate_lake_moon': {
        const id = target.slice('gate_'.length) as LakeId;
        if (isFree(save, id)) return enterScene(save, id);
        state.panel = { id: 'gate', lake: id };
        return nothing();
      }
      case 'quest_board':
        state.panel = { id: 'quests', lake: null };
        return nothing();
      default:
        state.panel = { id: target, lake: null };
        walker.face(walker.scene().npcs.find((n) => n.id === target)!.x);
        return nothing();
    }
  }

  return {
    rules: {
      walkTo: {
        can({ to }) {
          if (state.panel) return { ok: false, reason: 'panel_open' };
          return state.save && (typeof to !== 'string' || walker.has(to)) ? { ok: true } : { ok: false, reason: 'not_here' };
        },
        run({ to }) {
          walker.go(to);
          return nothing();
        },
      },
      enterLake: {
        can: ({ lakeId, pay }) => (state.save && state.panel?.lake === lakeId ? checkEntry(state.save, lakeId, pay) : { ok: false, reason: 'not_here' }),
        run({ lakeId, pay }) {
          const save = state.save!;
          const price = priceOf(lakeId, pay);
          save.currency.xu -= price;
          if (pay === 'forever') save.location.unlockedLakes.push(lakeId);
          const { events, persist } = enterScene(save, lakeId);
          return { events: [{ type: 'xuChanged', delta: -price }, ...events], persist };
        },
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
