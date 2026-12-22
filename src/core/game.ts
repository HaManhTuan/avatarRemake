import { type Activity, nothing, type Rule, type State } from './activities/activity.ts';
import { fishing } from './activities/fishing.ts';
import { profile } from './activities/profile.ts';
import { travel } from './activities/travel.ts';
import type { Clock } from './clock.ts';
import { RODS } from './data/rods.ts';
import { SCENES, sceneName } from './data/scenes.ts';
import { routesOf } from './lakes.ts';
import type { Rng } from './rng.ts';
import { type Carry, clone, type Save } from './save.ts';
import type { Allowed, Command, GameEvent, GameView, Outcome } from './types.ts';
import { createWalker } from './world.ts';

/** Cửa duy nhất vào luật game. */
export interface Game {
  /** Xử lý mọi mốc thời gian đã tới hạn, rồi chạy lệnh. Lệnh bị từ chối không đổi trạng thái. */
  dispatch(command: Command): Outcome;
  tick(): Outcome;
  view(): GameView;
  /** Bản sao để ghi ra đĩa; `null` khi chưa có nhân vật, nên không bao giờ ghi nhầm. */
  snapshot(): Save | null;
}

export type GameStart = { kind: 'save'; save: Save } | { kind: 'empty'; carry: Carry | null };
export interface GameOptions {
  start: GameStart;
  clock: Clock;
  rng: Rng;
}

/** Gộp nhiều kết quả xảy ra nối nhau. */
const merge = (...outcomes: Outcome[]): Outcome => ({ events: outcomes.flatMap((o): GameEvent[] => o.events), persist: outcomes.some((o) => o.persist) });

export function createGame({ start, clock, rng }: GameOptions): Game {
  const state: State = {
    save: start.kind === 'save' ? clone(start.save) : null,
    carry: start.kind === 'empty' ? start.carry : null,
    panel: null,
    walker: createWalker(clock),
    turn: null,
  };
  state.walker.enter(SCENES[state.save?.location.sceneId ?? 'village']);

  const panels: Activity = {
    rules: {
      closePanel: {
        can: () => ({ ok: true }),
        run() {
          state.panel = null;
          return nothing();
        },
      },
    },
  };
  const activities = [profile(state), travel(state), fishing(state, clock, rng), panels];
  const rules: Activity['rules'] = Object.assign({}, ...activities.map((a) => a.rules));

  function ruleOf(command: Command): Rule<Command> {
    const rule = rules[command.type];
    if (!rule) throw new Error(`Chưa có luật cho lệnh ${command.type}`);
    return rule as Rule<Command>;
  }

  /** Xử lý mọi mốc thời gian đã tới hạn. */
  const tick = (): Outcome => merge(...activities.flatMap((a) => (a.tick ? [a.tick()] : [])));

  /** Dùng chung cho `can` và `dispatch`, nên nút mờ và lệnh bị từ chối không thể lệch nhau. */
  const can = (command: Command): Allowed => ruleOf(command).can(command);

  function run(command: Command): Outcome {
    const rule = ruleOf(command);
    if (rule.skip?.(command)) return nothing();
    const allowed = rule.can(command);
    if (allowed.ok) return rule.run(command);
    const { ok: _, ...why } = allowed;
    return { events: [{ type: 'rejected', command: command.type, ...why }], persist: false };
  }

  function dispatch(command: Command): Outcome {
    const due = tick();
    return merge(due, run(command));
  }

  function view(): GameView {
    const { save, carry, panel, walker, turn } = state;
    const sceneId = save?.location.sceneId ?? 'village';
    const here = walker.now();
    const rodId = save?.equipment.equippedRodId;
    const baitId = save?.equipment.selectedBaitId;
    return {
      phase: !save ? 'noProfile' : turn ? turn.phase : panel ? 'panelOpen' : here.walking ? 'walking' : 'free',
      scene: sceneId,
      player: save && { ...save.profile, ...here.at, facing: here.facing, walked: here.walked, speed: here.speed },
      float: turn && turn.phase !== 'result' ? turn.float : null,
      mood: { expression: 'IDLE_NORMAL', bubble: null },
      openPanel: panel,
      routes: save ? routesOf(save) : [],
      hud: save && {
        xu: save.currency.xu,
        stamina: save.stats.stamina,
        hunger: save.stats.hunger,
        durability: save.equipment.rods[rodId!]!,
        maxDurability: RODS.find((r) => r.id === rodId)!.maxDurability,
        baitId: baitId!,
        baitCount: save.equipment.baits[baitId!],
        basketCount: save.basket.length,
        sceneName: sceneName(sceneId),
      },
      qte: turn?.phase === 'qte' ? { ...turn.qte!, leftMs: Math.max(0, turn.until - clock.mono()), slowed: false } : null,
      result: turn?.outcome ? { outcome: turn.outcome, ...(turn.fish && { fish: turn.fish }) } : null,
      gear: save && save.equipment,
      bag: save?.foodBag ?? [],
      basket: save?.basket ?? [],
      quests: save?.quests ?? { items: [], bonusPaid: false },
      stats: { ...(save?.records ?? { totalCaught: 0, totalMissed: 0, heaviestFishKg: 0 }), days: save?.telemetry.days ?? {} },
      settings: save?.settings ?? carry?.settings ?? { muted: false, guideSeen: false },
      can,
    };
  }

  return { dispatch, tick, view, snapshot: () => clone(state.save) };
}
