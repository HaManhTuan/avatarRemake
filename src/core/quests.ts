// Nhiệm vụ hằng ngày (BR16): bốc việc, đếm tiến độ, tính thưởng.
import { LAKES } from './data/lakes.ts';
import { FISH } from './data/fish.ts';
import { QUEST_BONUS, QUEST_REWARD, QUESTS, QUESTS_PER_DAY, type QuestType } from './data/quests.ts';
import { isFree } from './lakes.ts';
import type { Rng } from './rng.ts';
import type { Quest, Save } from './save.ts';
import type { GameEvent } from './types.ts';

const take = <T>(from: T[], rng: Rng): T => from.splice(Math.floor(rng() * from.length), 1)[0]!;

/** Bốc các việc khác nhau cho một ngày. Hồ chỉ định luôn là hồ vào được mà không mất phí. */
export function rollQuests(save: Save, rng: Rng): Quest[] {
  const left = [...QUESTS];
  return Array.from({ length: QUESTS_PER_DAY }, () => {
    const { type, target } = take(left, rng);
    const quest: Quest = { type, target, progress: 0, rewarded: false };
    if (type === 'catch_at_lake') quest.lakeId = take(LAKES.map((l) => l.id).filter((id) => isFree(save, id)), rng);
    return quest;
  });
}

/** Những gì vừa làm được, tính theo từng loại việc. */
export type Deeds = Partial<Record<QuestType, number>>;

/** Một lần thắng QTE: con cá, và có sai phím nào không. */
export function deedsOfCatch(speciesId: string, perfect: boolean): Deeds {
  const { tier } = FISH.find((f) => f.id === speciesId)!;
  // rác cũng tính là 1 con
  return { catch_any: 1, catch_at_lake: 1, catch_good: Number(tier === 'good'), catch_rare: Number(tier === 'rare' || tier === 'vip'), perfect_qte: Number(perfect) };
}

/** Cộng vào các việc đang dở, việc nào đủ thì thưởng luôn. Mỗi việc chỉ thưởng một lần. */
export function advance(save: Save, deeds: Deeds): GameEvent[] {
  const events: GameEvent[] = [];
  const { quests } = save;
  quests.items.forEach((q, index) => {
    const add = q.lakeId && q.lakeId !== save.location.sceneId ? 0 : (deeds[q.type] ?? 0);
    if (q.rewarded || !add) return;
    q.progress = Math.min(q.target, q.progress + add);
    events.push({ type: 'questProgress', index });
    if (q.progress < q.target) return;
    q.rewarded = true;
    const bonus = !quests.bonusPaid && quests.items.every((other) => other.rewarded) ? QUEST_BONUS : 0;
    if (bonus) quests.bonusPaid = true;
    const delta = QUEST_REWARD + bonus;
    save.currency.xu += delta;
    events.push({ type: 'questDone', index, reward: QUEST_REWARD, ...(bonus && { bonus }) }, { type: 'xuChanged', delta });
  });
  return events;
}
