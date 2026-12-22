import { expect, test } from 'vitest';
import type { GameView } from '../../src/core/types.ts';
import { type Ride, rideAt, stepRide } from '../../src/render/ride.ts';

const at = (scene: GameView['scene'], player = true) => ({ scene, player: player ? {} : null }) as unknown as GameView;

/** Chạy hết chuyến, mỗi khung `dt` giây; trả số khung đã qua. */
function run(ride: Ride, dt: number): number {
  let frames = 0;
  for (let r: Ride | null = ride; r; r = stepRide(r, at('lake_eco'), at('lake_eco'), dt)) frames++;
  return frames;
}

test('xe chỉ chạy khi đổi cảnh, không chạy lúc mới mở game hay chưa có nhân vật', () => {
  expect(stepRide(null, null, at('lake_eco'), 0.016)).toBeNull();
  expect(stepRide(null, at('village'), at('village'), 0.016)).toBeNull();
  expect(stepRide(null, at('village', false), at('lake_eco', false), 0.016)).toBeNull();
  expect(stepRide(null, at('village'), at('lake_eco'), 0.016)).toMatchObject({ t: 0, from: { scene: 'village' } });
});

test('TC-T26.4: cả chuyến không quá 3,5 giây, khách lên xe rồi mới đổi cảnh', () => {
  const ride = stepRide(null, at('village'), at('lake_eco'), 0)!;
  expect(run(ride, 0.05)).toBeLessThanOrEqual(3.5 / 0.05 + 1);
  expect(rideAt(0, 200)).toMatchObject({ boarded: false, arrived: false, fade: 0 });
  expect(rideAt(1.5, 200)).toMatchObject({ busX: 200, arrived: false });
  expect(rideAt(2, 200)).toMatchObject({ boarded: true, arrived: false });
  expect(rideAt(3.2, 200)).toMatchObject({ arrived: true, fade: 1 });
  expect(rideAt(3.5, 200).fade).toBeCloseTo(0);
});

test('TC-T26.5: ẩn tab 60 giây thì xe chỉ tiến một khung, vẫn tới đúng cảnh', () => {
  const ride = stepRide(null, at('village'), at('lake_eco'), 0)!;
  const after = stepRide(ride, at('lake_eco'), at('lake_eco'), 60)!;
  expect(after.t).toBeCloseTo(0.05);
  expect(run(after, 0.05)).toBeGreaterThan(60);
  expect(rideAt(after.t, 200).arrived).toBe(false);
});
