import { describe, expect, test } from 'vitest';
import { FISH } from '../../src/core/data/fish.ts';
import { priceOf, speciesOdds, tierRates, weigh } from '../../src/core/fishTable.ts';
import { seededRng } from '../../src/core/rng.ts';

const fish = (id: string) => FISH.find((f) => f.id === id)!;
const odds = (lake: 'lake_eco' | 'lake_moon') => Object.fromEntries(speciesOdds(lake, 'bamboo_old', 'rice').map((o) => [o.fish.id, +o.pct.toFixed(4)]));

describe('bảng tỉ lệ (BR8, BR9)', () => {
  const rounded = (r: Record<string, number>) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, +v.toFixed(4)]));

  test('TC-T7.1: Hồ Sinh Thái, Cần tre, mồi cơm', () => {
    expect(rounded(tierRates('lake_eco', 'bamboo_old', 'rice'))).toEqual({ trash: 5, common: 60, good: 30, rare: 5, vip: 0 });
  });
  test('TC-T7.2: Hồ Mũi Đá, Cần VIP, Mồi VIP', () => {
    expect(rounded(tierRates('lake_deep', 'vip_rod', 'vip_bait'))).toEqual({ trash: 4, common: 24, good: 32, rare: 32, vip: 8 });
  });
  test('TC-T7.3: Hồ Sinh Thái không có VIP dù đồ tốt nhất', () => {
    const r = tierRates('lake_eco', 'vip_rod', 'vip_bait');
    expect(r.vip).toBe(0);
    expect(r.rare).toBeCloseTo(8);
    expect(Object.values(r).reduce((a, b) => a + b)).toBeCloseTo(100);
  });
  test('TC-T7.4: tỉ lệ từng loài ở Hồ Sinh Thái', () => {
    expect(odds('lake_eco')).toEqual({ old_can: 3.5, boot: 1.5, ca_ro: 42, ca_chep: 18, ca_loc: 21, ca_tre: 9, ca_map: 5 });
  });
  test('TC-T7.5: hạng Khá ở Hồ Tròn chia 60/30/10', () => {
    expect(odds('lake_moon')).toMatchObject({ ca_tre: 25.2, ca_chim: 12.6, ca_lang: 4.2 });
  });
});

describe('cân nặng và giá (BR15)', () => {
  test('TC-T7.19: Cá rô nhỏ nhất 18 Xu, lớn nhất 53 Xu', () => {
    expect(priceOf(fish('ca_ro'), 0.3)).toBe(18);
    expect(priceOf(fish('ca_ro'), 1.1)).toBe(53);
    expect(priceOf(fish('ca_ro'), 0.85)).toBe(42);
  });
  test('cân nặng nằm trong khoảng của loài, làm tròn 0,01 kg', () => {
    const rng = seededRng(3);
    for (let i = 0; i < 500; i++) {
      const kg = weigh(rng, fish('ca_map'));
      expect(kg).toBeGreaterThanOrEqual(5);
      expect(kg).toBeLessThanOrEqual(14);
      expect(Math.abs(kg * 100 - Math.round(kg * 100))).toBeLessThan(1e-9);
    }
  });
});
