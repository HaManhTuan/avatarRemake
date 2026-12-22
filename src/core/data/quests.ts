/** 6 loại việc hằng ngày và số cần đạt (BR16). */
export const QUESTS = [
  { type: 'catch_any', target: 10 },
  { type: 'catch_good', target: 3 },
  { type: 'catch_rare', target: 1 },
  { type: 'sell_xu', target: 500 },
  { type: 'perfect_qte', target: 5 },
  { type: 'catch_at_lake', target: 5 },
] as const;
export type QuestType = (typeof QUESTS)[number]['type'];

export const QUESTS_PER_DAY = 3;
export const QUEST_REWARD = 100;
export const QUEST_BONUS = 200;
