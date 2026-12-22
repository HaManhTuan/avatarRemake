import type { Pose } from '../art/pieces.ts';

/** Mỗi nhịp ứng với chừng này đơn vị đường đi, để bàn chân không trượt trên đất dù đi nhanh hay chậm. */
export const STRIDE = 14;
const CYCLE = ['walk1', 'pass', 'walk2', 'pass'] as const satisfies Pose[];

/** Dáng bước khi đã đi được `walked` đơn vị. */
export const gait = (walked: number): Pose => CYCLE[Math.floor(walked / STRIDE) % CYCLE.length]!;
