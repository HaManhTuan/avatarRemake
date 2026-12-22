// Chuỗi mũi tên kiểu Audition (BR10).
import { QTE_MAX_MISTAKES } from './data/limits.ts';
import type { Rng } from './rng.ts';
import type { Arrow } from './types.ts';

const ARROWS: readonly Arrow[] = ['up', 'down', 'left', 'right'];

export interface Qte {
  keys: Arrow[];
  index: number;
  mistakes: number;
  totalMs: number;
}

export const arrows = (rng: Rng, count: number): Arrow[] => Array.from({ length: count }, () => ARROWS[Math.floor(rng() * ARROWS.length)]!);

/** Bấm một phím. `right` và `wrong` là còn chơi tiếp; sai thì về phím đầu. */
export function pressKey(qte: Qte, key: Arrow): 'right' | 'wrong' | 'won' | 'lost' {
  if (key === qte.keys[qte.index]) return ++qte.index === qte.keys.length ? 'won' : 'right';
  qte.index = 0;
  return ++qte.mistakes >= QTE_MAX_MISTAKES ? 'lost' : 'wrong';
}
