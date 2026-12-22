import type { Pose } from '../art/pieces.ts';

/** Mỗi nhịp ứng với khoảng 14 đơn vị đường đi, để bàn chân không trượt trên đất. */
export const BEAT_MS = 115;
const CYCLE = ['walk1', 'pass', 'walk2', 'pass'] as const satisfies Pose[];

/** Dáng bước sau `ms` kể từ lúc bắt đầu đi. */
export const gait = (ms: number): Pose => CYCLE[Math.floor(ms / BEAT_MS) % CYCLE.length]!;
