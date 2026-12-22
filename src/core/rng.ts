/** Nguồn ngẫu nhiên: số trong [0, 1). */
export type Rng = () => number;

/** Nguồn ngẫu nhiên lặp lại được, dùng cho test và mô phỏng. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Số thực đều trong [min, max). */
export const uniform = (rng: Rng, min: number, max: number): number => min + rng() * (max - min);

/** Chọn một chỉ số theo trọng số; trọng số không cần cộng thành 1. */
export function pickIndex(rng: Rng, weights: readonly number[]): number {
  let left = rng() * weights.reduce((a, b) => a + b, 0);
  let last = -1;
  for (const [i, w] of weights.entries()) {
    if (w <= 0) continue;
    last = i;
    left -= w;
    if (left < 0) break;
  }
  if (last < 0) throw new Error('pickIndex cần ít nhất một trọng số dương');
  return last;
}
