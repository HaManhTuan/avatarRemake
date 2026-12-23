import { BAITS } from '../data/baits.ts';
import { FISH, type Tier } from '../data/fish.ts';
import { BASKET_MAX, isHungry, isTired } from '../data/limits.ts';
import { RODS } from '../data/rods.ts';
import { SCENES } from '../data/scenes.ts';
import type { Clock } from '../clock.ts';
import { pickFish } from '../fishTable.ts';
import { arrows, pressKey } from '../qte.ts';
import { type Rng, uniform } from '../rng.ts';
import type { LakeId } from '../data/lakes.ts';
import type { Save } from '../save.ts';
import type { Allowed, Arrow, GameEvent, Outcome, TurnOutcome } from '../types.ts';
import { castFrom, fishingSpotAt } from '../world.ts';
import { type Activity, nothing, type State, type Turn } from './activity.ts';

/** BR7: thời gian chờ trước khi trừ phần giảm của mồi. */
const [WAIT_MIN, WAIT_MAX] = [3000, 6000];
/** Cá cắn được chừng này để giật. */
const HOOK_MS = 2500;
/** Kết quả hiện chừng này rồi về tự do. */
const RESULT_MS = 1500;
/** BR12: phím lên/xuống trễ trong khoảng này khi đói hoặc mệt. */
const [DELAY_MIN, DELAY_MAX] = [180, 320];

/** Điều kiện quăng (BR6). */
function checkCast(state: State, save: Save): Allowed {
  if (state.panel) return { ok: false, reason: 'panel_open' };
  const { at, walking } = state.walker.now();
  if (walking) return { ok: false, reason: 'moving' };
  const scene = SCENES[save.location.sceneId];
  if (!fishingSpotAt(scene, at)) return { ok: false, reason: 'not_at_spot', hint: scene.lake?.hint ?? 'bus' };
  if (save.basket.length >= BASKET_MAX) return { ok: false, reason: 'basket_full' };
  const { equippedRodId, rods, selectedBaitId, baits } = save.equipment;
  if (!rods[equippedRodId]) return { ok: false, reason: 'rod_broken' };
  if (!save.stats.stamina) return { ok: false, reason: 'no_stamina' };
  return baits[selectedBaitId] ? { ok: true } : { ok: false, reason: 'no_bait' };
}

/** BR11: độ bền và thể lực mất theo hạng cá, thắng hay thua như nhau. */
const COST: Record<Tier, { durability: number; stamina: number }> = {
  trash: { durability: 1, stamina: 4 },
  common: { durability: 1, stamina: 4 },
  good: { durability: 1, stamina: 6 },
  rare: { durability: 2, stamina: 9 },
  vip: { durability: 2, stamina: 9 },
};
/** Lỡ giật luôn mất mức thấp nhất. Mọi lượt còn mất thêm độ no. */
const MISSED_COST = COST.trash;
const HUNGER_COST = 3;

/** Trả giá một lượt đã xong, ghi cá và kỷ lục. */
function settle(state: State, turn: Turn, outcome: TurnOutcome, endedAt: number): Outcome {
  const save = state.save!;
  const fish = turn.fish!;
  const cost = outcome === 'missed' ? MISSED_COST : COST[FISH.find((f) => f.id === fish.speciesId)!.tier];
  const { rods, equippedRodId } = save.equipment;
  rods[equippedRodId] = Math.max(0, rods[equippedRodId]! - cost.durability);
  save.stats.stamina = Math.max(0, save.stats.stamina - cost.stamina);
  save.stats.hunger = Math.max(0, save.stats.hunger - HUNGER_COST);
  const { records } = save;
  const won = outcome === 'won';
  if (won) {
    save.basket.push(fish);
    records.totalCaught++;
    records.heaviestFishKg = Math.max(records.heaviestFishKg, fish.weight);
  } else records.totalMissed++;
  const caught = won ? { fish } : {};
  state.turn = { phase: 'result', until: endedAt + RESULT_MS, float: turn.float, outcome, ...caught };
  return { events: [{ type: 'turnEnded', outcome, ...caught, ...(won && { perfect: !turn.qte!.mistakes }) }, { type: 'statsChanged' }], persist: true };
}

/** Ghi nhận một phím vào chuỗi tại lúc `at`. */
function accept(state: State, turn: Turn, key: Arrow, at: number): Outcome {
  const hit = pressKey(turn.qte!, key);
  const events: GameEvent[] = [{ type: hit === 'right' || hit === 'won' ? 'keyAccepted' : 'keyWrong', key }];
  if (hit === 'right' || hit === 'wrong') return { events, persist: false };
  const end = settle(state, turn, hit, at);
  return { events: [...events, ...end.events], persist: true };
}

/** Lượt câu: quăng, chờ cá, giật. Lượt đang dở không nằm trong bản lưu. */
export function fishing(state: State, clock: Pick<Clock, 'mono'>, rng: Rng): Activity {
  return {
    rules: {
      cast: {
        // bấm Space khi đang trong lượt thì bỏ qua, không phạt
        skip: () => !!state.turn,
        can: () => (state.turn ? { ok: false, reason: 'busy' } : state.save ? checkCast(state, state.save) : { ok: false, reason: 'not_here' }),
        run() {
          const save = state.save!;
          const { baits, selectedBaitId } = save.equipment;
          const bait = BAITS.find((b) => b.id === selectedBaitId)!;
          const { at, facing } = state.walker.now();
          const { float } = castFrom(SCENES[save.location.sceneId], at, facing);
          state.walker.face(float.x);
          baits[selectedBaitId]--;
          const wait = uniform(rng, WAIT_MIN, WAIT_MAX) * (1 - bait.waitCutPct / 100);
          state.turn = { phase: 'waiting', until: clock.mono() + wait, castAt: clock.mono(), float };
          return { events: [{ type: 'castStarted' }], persist: true };
        },
      },
      hook: {
        skip: () => state.turn?.phase !== 'bite',
        can: () => (state.turn?.phase === 'bite' ? { ok: true } : { ok: false, reason: 'busy' }),
        run() {
          const turn = state.turn!;
          const rod = RODS.find((r) => r.id === state.save!.equipment.equippedRodId)!;
          const species = FISH.find((f) => f.id === turn.fish!.speciesId)!;
          const totalMs = species.timeMs + rod.extraMs;
          const { stats } = state.save!;
          const delayed = isHungry(stats) || isTired(stats) ? { delayed: [] } : {};
          state.turn = { ...turn, phase: 'qte', until: clock.mono() + totalMs, qte: { keys: arrows(rng, species.keys), index: 0, mistakes: 0, totalMs }, ...delayed };
          return { ...nothing(), events: [{ type: 'qteStarted' }] };
        },
      },
      qteKey: {
        // phím bấm ngoài lúc QTE không có nghĩa gì
        skip: () => state.turn?.phase !== 'qte',
        can: () => (state.turn?.phase === 'qte' ? { ok: true } : { ok: false, reason: 'busy' }),
        run({ key }) {
          const turn = state.turn!;
          const now = clock.mono();
          if (turn.delayed) {
            const delay = key === 'up' || key === 'down' ? uniform(rng, DELAY_MIN, DELAY_MAX) : 0;
            // phím bấm sau không được ghi nhận trước phím bấm trước
            const at = Math.max(turn.delayed.at(-1)?.at ?? 0, now + delay);
            if (at > now) {
              turn.delayed.push({ key, at });
              return nothing();
            }
          }
          return accept(state, turn, key, now);
        },
      },
    },
    tick() {
      const events: GameEvent[] = [];
      let persist = false;
      // đi lần lượt qua các mốc đã tới hạn, tính từ mốc trước chứ không từ lúc được gọi
      for (let turn = state.turn; turn; turn = state.turn) {
        // phím trễ tới hạn trước khi hết giờ thì được tính, sau hạn thì không (AC-FR9.4)
        const due = turn.phase === 'qte' ? turn.delayed?.[0] : undefined;
        if (due && due.at <= Math.min(clock.mono(), turn.until)) {
          turn.delayed!.shift();
          const hit = accept(state, turn, due.key, due.at);
          events.push(...hit.events);
          persist ||= hit.persist;
          continue;
        }
        if (clock.mono() < turn.until) break;
        if (turn.phase === 'waiting') {
          const save = state.save!;
          const { equippedRodId, selectedBaitId } = save.equipment;
          const fish = pickFish(rng, save.location.sceneId as LakeId, equippedRodId, selectedBaitId);
          state.turn = { ...turn, phase: 'bite', until: turn.until + HOOK_MS, fish };
          events.push({ type: 'bite' });
        } else if (turn.phase === 'result') state.turn = null;
        else {
          // quá hạn giật hoặc hết giờ QTE
          const end = settle(state, turn, turn.phase === 'bite' ? 'missed' : 'lost', turn.until);
          events.push(...end.events);
          persist = true;
        }
      }
      return { events, persist };
    },
  };
}
