// Chuyến xe buýt khi đổi cảnh: chỉ là phần hình. Core đã đổi cảnh ngay, ở đây giữ view cũ để vẽ.
import { clamp, mix } from '../art/brush.ts';
import type { GameView } from '../core/types.ts';

const ARRIVE = 1.3;
const BOARD = 0.7;
const LEAVE = 1.2;
const REVEAL = 0.3;
const DURATION = ARRIVE + BOARD + LEAVE + REVEAL;

export interface Ride {
  /** Cảnh đang rời đi. */
  from: GameView;
  /** Giây đã chạy. */
  t: number;
}

/** Bắt đầu khi người chơi đổi cảnh; `null` là không có xe. */
export function stepRide(ride: Ride | null, prev: GameView | null, view: GameView, dt: number): Ride | null {
  if (prev?.player && view.player && prev.scene !== view.scene) return { from: prev, t: 0 };
  if (!ride) return null;
  // khung dài (tab vừa bị ẩn) chỉ tính như một khung
  const t = ride.t + Math.min(dt, 0.05);
  return t < DURATION ? { from: ride.from, t } : null;
}

/** Xe ở đâu, khách đã lên chưa, màn tối bao nhiêu và đã sang cảnh mới chưa. */
export function rideAt(t: number, stop: number): { busX: number; boarded: boolean; fade: number; arrived: boolean } {
  const gone = ARRIVE + BOARD + LEAVE;
  const busX =
    t < ARRIVE ? mix(-190, stop, 1 - (1 - t / ARRIVE) ** 3) : t < ARRIVE + BOARD ? stop : stop + ((t - ARRIVE - BOARD) / LEAVE) ** 2 * 960;
  const arrived = t >= gone - 1e-9;
  const fade = arrived ? 1 - (t - gone) / REVEAL : (t - (gone - 0.4)) / 0.4;
  return { busX, boarded: t > ARRIVE + 0.35, fade: clamp(fade, 0, 1), arrived };
}
