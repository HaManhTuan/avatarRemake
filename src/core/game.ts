import type { Clock } from './clock.ts';
import type { LakeId } from './data/lakes.ts';
import { RODS } from './data/rods.ts';
import { SCENES, sceneName } from './data/scenes.ts';
import { checkEntry, isFree, priceOf } from './lakes.ts';
import { checkName, newSave } from './profile.ts';
import type { Rng } from './rng.ts';
import { type Carry, clone, type Save, type SceneId } from './save.ts';
import type { Allowed, Command, Facing, GameEvent, GameView, Outcome, PanelId, Point, TargetId } from './types.ts';
import { alongPath, type Destination, findPath, lengthOf, resolveClick, SPEED } from './world.ts';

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

const nothing = (): Outcome => ({ events: [], persist: false });

interface Walk {
  path: Point[];
  since: number;
  arrivesAt: number;
  target: TargetId | null;
}

export function createGame({ start, clock }: GameOptions): Game {
  let save: Save | null = null;
  let carry: Carry | null = null;
  let at: Point = SCENES.village.spawn;
  let facing: Facing = 'right';
  let walk: Walk | null = null;
  let openPanel: PanelId | null = null;
  let gate: LakeId | null = null;
  if (start.kind === 'save') {
    save = clone(start.save);
    at = SCENES[save.location.sceneId].spawn;
  } else {
    carry = start.carry;
  }

  const scene = () => SCENES[save?.location.sceneId ?? 'village'];

  /** Vị trí và hướng ngay lúc này, kể cả khi đang đi giữa đường. */
  function position(): { at: Point; facing: Facing } {
    if (!walk) return { at, facing };
    const now = alongPath(walk.path, ((clock.mono() - walk.since) / 1000) * SPEED);
    return { at: now.at, facing: now.facing ?? facing };
  }

  function startWalk({ to, target }: Destination): void {
    ({ at, facing } = position());
    const path = findPath(scene(), at, to);
    const since = clock.mono();
    walk = { path, since, arrivesAt: since + (lengthOf(path) / SPEED) * 1000, target };
  }

  function enterScene(s: Save, id: SceneId): Outcome {
    s.location.sceneId = id;
    at = SCENES[id].spawn;
    facing = 'right';
    openPanel = gate = null;
    return { events: [{ type: 'sceneChanged', scene: id }], persist: true };
  }

  function arrive(s: Save, target: TargetId | null): Outcome {
    switch (target) {
      case null:
      case 'tree':
        return nothing();
      case 'gate_village':
        return enterScene(s, 'village');
      case 'gate_lake_eco':
      case 'gate_lake_deep':
      case 'gate_lake_moon': {
        const id = target.slice('gate_'.length) as LakeId;
        if (isFree(s, id)) return enterScene(s, id);
        openPanel = 'gate';
        gate = id;
        return nothing();
      }
      case 'quest_board':
        openPanel = 'quests';
        return nothing();
      default: {
        openPanel = target;
        facing = scene().npcs.find((n) => n.id === target)!.x < at.x ? 'left' : 'right';
        return nothing();
      }
    }
  }

  /** Xử lý mọi mốc thời gian đã tới hạn. */
  function tick(): Outcome {
    if (!save || !walk || clock.mono() < walk.arrivesAt) return nothing();
    ({ at, facing } = position());
    const { target } = walk;
    walk = null;
    const { events, persist } = arrive(save, target);
    return { events: [{ type: 'arrived', at: target }, ...events], persist };
  }

  /** Dùng chung cho `can` và `dispatch`, nên nút mờ và lệnh bị từ chối không thể lệch nhau. */
  function can(command: Command): Allowed {
    switch (command.type) {
      case 'createProfile':
        return checkName(command.name);
      case 'walkTo':
        if (openPanel) return { ok: false, reason: 'panel_open' };
        return save && (typeof command.to !== 'string' || scene().targets[command.to]) ? { ok: true } : { ok: false, reason: 'not_here' };
      case 'closePanel':
        return { ok: true };
      case 'enterLake':
        return save && gate === command.lakeId ? checkEntry(save, command.lakeId, command.pay) : { ok: false, reason: 'not_here' };
      default:
        throw new Error(`Chưa có luật cho lệnh ${command.type}`);
    }
  }

  function run(command: Command): Outcome {
    if (command.type === 'createProfile' && save) return nothing();
    const allowed = can(command);
    if (!allowed.ok) {
      const { ok: _, ...why } = allowed;
      return { events: [{ type: 'rejected', command: command.type, ...why }], persist: false };
    }
    switch (command.type) {
      case 'createProfile':
        save = newSave({ name: command.name, gender: command.gender, outfitId: command.outfitId }, carry);
        carry = null;
        return { events: [{ type: 'profileCreated' }], persist: true };
      case 'walkTo':
        startWalk(typeof command.to === 'string' ? { to: scene().targets[command.to]!.stand, target: command.to } : resolveClick(scene(), command.to));
        return nothing();
      case 'closePanel':
        openPanel = gate = null;
        return nothing();
      case 'enterLake': {
        const { lakeId, pay } = command;
        const price = priceOf(lakeId, pay);
        save!.currency.xu -= price;
        if (pay === 'forever') save!.location.unlockedLakes.push(lakeId);
        const { events, persist } = enterScene(save!, lakeId);
        return { events: [{ type: 'xuChanged', delta: -price }, ...events], persist };
      }
      default:
        return nothing();
    }
  }

  function dispatch(command: Command): Outcome {
    const due = tick();
    const done = run(command);
    const events: GameEvent[] = [...due.events, ...done.events];
    return { events, persist: due.persist || done.persist };
  }

  function view(): GameView {
    const sceneId = save?.location.sceneId ?? 'village';
    const here = position();
    const rodId = save?.equipment.equippedRodId;
    const baitId = save?.equipment.selectedBaitId;
    return {
      phase: !save ? 'noProfile' : openPanel ? 'panelOpen' : walk ? 'walking' : 'free',
      scene: sceneId,
      player: save && { ...save.profile, ...here.at, facing: here.facing },
      float: null,
      mood: { expression: 'IDLE_NORMAL', bubble: null },
      openPanel,
      gate,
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
      qte: null,
      result: null,
      gear: save && save.equipment,
      bag: save?.foodBag ?? [],
      basket: save?.basket ?? [],
      quests: save?.quests ?? { items: [], bonusPaid: false },
      stats: { ...(save?.records ?? { totalCaught: 0, totalMissed: 0, heaviestFishKg: 0 }), days: save?.telemetry.days ?? {} },
      settings: save?.settings ?? carry?.settings ?? { muted: false, guideSeen: false },
      can,
    };
  }

  return { dispatch, tick, view, snapshot: () => clone(save) };
}
