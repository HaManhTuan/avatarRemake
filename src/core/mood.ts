// Đúng một biểu cảm và bong bóng cho mỗi tình huống, xét theo thứ tự ưu tiên của BR13.
import { isHungry, isTired } from './data/limits.ts';
import type { Save } from './save.ts';
import type { Mood, TurnOutcome } from './types.ts';

/** Chờ cá quá chừng này thì ngáp. */
const YAWN_MS = 2500;

export interface Moment {
  stats: Save['stats'];
  resting: boolean;
  turn: { phase: 'waiting' | 'bite' | 'qte' | 'result'; waitedMs?: number; outcome?: TurnOutcome } | null;
}

export function moodOf({ stats, resting, turn }: Moment): Mood {
  if (turn?.phase === 'bite') return { expression: 'BITE_SHOCK', bubble: 'bite' };
  // pha kết quả dài đúng 1,5 giây
  if (turn?.phase === 'result') return turn.outcome === 'won' ? { expression: 'CATCH_HAPPY', bubble: 'happy' } : { expression: 'CATCH_FAIL', bubble: 'sad' };
  if (resting) return { expression: 'RESTING_TREE', bubble: 'zzz' };
  if (turn?.phase === 'waiting' && turn.waitedMs! > YAWN_MS) return { expression: 'IDLE_YAWN', bubble: 'zzz' };
  // vừa đói vừa mệt thì hiện đói (Q75)
  if (isHungry(stats)) return { expression: 'TIRED_HUNGRY', bubble: 'food' };
  if (isTired(stats)) return { expression: 'TIRED_HUNGRY', bubble: 'water' };
  return { expression: 'IDLE_NORMAL', bubble: null };
}
