// Đổi trạng thái đi của core thành dáng để vẽ: bước chân, độ sải, hướng quay.
import { clamp } from '../art/brush.ts';
import type { Scene } from '../core/data/scenes.ts';
import type { GameView, NpcId } from '../core/types.ts';

export interface Gait {
  /** Quãng đường core cộng dồn ở khung trước. */
  last: number;
  /** Quãng đường theo cỡ nhân vật, cộng từng đoạn nên đổi cỡ không làm chân nhảy. */
  walked: number;
  stride: number;
  turn: number;
}

/** Gần đường chân trời thì người nhỏ hơn một chút; `y` theo hệ 480x240. */
export const scaleAt = (y: number): number => 0.8 + 0.18 * clamp((y - 110) / 120, 0, 1);

/** Người bán quay mặt về phía khách đứng (1 là phải, -1 là trái), hoặc ra trước (0). */
export const npcTurn = (scene: Scene, id: NpcId): 1 | 0 | -1 => {
  const { x, front } = scene.npcs.find((n) => n.id === id)!;
  return front ? 0 : scene.targets[id]!.stand.x < x ? -1 : 1;
};

export function stepGait(prev: Gait | null, { phase, player }: GameView, dt: number): Gait {
  const { walked, speed, facing, y } = player!;
  const face = facing === 'left' ? -1 : 1;
  if (!prev) return { last: walked, walked: 0, stride: 0, turn: face };
  return {
    last: walked,
    // khung 960x480 gấp đôi hệ của core
    walked: prev.walked + (Math.max(0, walked - prev.last) * 2) / scaleAt(y),
    stride: phase === 'walking' ? clamp(speed / 46, 0, 1) : 0,
    turn: prev.turn + clamp(face - prev.turn, -9 * dt, 9 * dt),
  };
}
