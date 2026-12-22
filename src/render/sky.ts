// Trời theo giờ trên máy người chơi (BR20). Chỉ đổi hình, core không biết giờ trong ngày.
import { clamp } from '../art/brush.ts';
import type { Sky } from '../art/index.ts';

const ramp = (hour: number, from: number, to: number) => clamp((hour - from) / (to - from), 0, 1);

/** `hour` là giờ dạng số lẻ từ 0 tới 24. Bình minh 4:45–7:00, hoàng hôn từ 16:30, đêm hẳn từ 19:15. */
export function skyAt(hour: number): Sky {
  const dawn = Math.min(ramp(hour, 4.75, 5.75), 1 - ramp(hour, 5.75, 7));
  const evening = Math.min(ramp(hour, 16.5, 17.5), 1 - ramp(hour, 18.25, 19.25));
  return { dusk: Math.max(dawn, evening), night: Math.max(1 - ramp(hour, 4.75, 5.75), ramp(hour, 18.25, 19.25)) };
}
