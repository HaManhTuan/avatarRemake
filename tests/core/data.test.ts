import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { BAITS } from '../../src/core/data/baits.ts';
import { FISH, fishIn, TIERS } from '../../src/core/data/fish.ts';
import { FOODS } from '../../src/core/data/foods.ts';
import { LAKES } from '../../src/core/data/lakes.ts';
import { RODS } from '../../src/core/data/rods.ts';

/** Đọc bảng ngay sau tiêu đề trong SPEC, để bảng số trong code không thể lệch SPEC. */
const spec = readFileSync('artifacts/specs/avatar-fishing-mvp.md', 'utf8');
function table(title: string): string[][] {
  const rows = spec.slice(spec.indexOf(`**${title}**`)).split('\n').slice(1);
  const from = rows.findIndex((l) => l.startsWith('|'));
  const to = rows.findIndex((l, i) => i > from && !l.startsWith('|'));
  return rows.slice(from + 2, to).map((l) => l.split('|').slice(1, -1).map((c) => c.replace(/`|★|\(đề xuất P1\)/g, '').trim()));
}
const vnd = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');

describe('TC-T3.1: bảng số khớp SPEC từng ô', () => {
  test('5 cần', () => {
    expect(RODS.map((r) => [r.id, r.name, vnd(r.price), `${r.maxDurability}`, `+${(r.extraMs / 1000).toFixed(1)}s`, `+${r.rareBonusPct}%`, `${r.repairPrice}`]))
      .toEqual(table('Bảng cần câu'));
  });

  test('4 mồi', () => {
    expect(BAITS.map((b) => [b.id, b.name, b.packPrice === null ? 'miễn phí khi hết' : vnd(b.packPrice), `${b.waitCutPct}%`, `+${b.rareBonusPct}%`]))
      .toEqual(table('Bảng mồi'));
  });

  test('5 món ăn', () => {
    expect(FOODS.map((f) => [f.id, f.name, vnd(f.price), `+${f.stamina}`, `+${f.hunger}`])).toEqual(table('Bảng đồ ăn'));
  });

  test('16 cá', () => {
    const tier = { trash: 'Rác', common: 'Thường', good: 'Khá', rare: 'Hiếm', vip: 'VIP' };
    const lake = { lake_eco: 'Sinh Thái', lake_deep: 'Hoàng Hôn', lake_moon: 'Nguyệt Quang' };
    expect(FISH).toHaveLength(16);
    expect(
      FISH.map((f) => [
        f.id, f.name, tier[f.tier], `${f.keys}`, `${(f.timeMs / 1000).toFixed(1)}s`, `${f.minKg.toFixed(1)}–${f.maxKg.toFixed(1)}`, vnd(f.basePrice),
        f.lakes.length === 3 ? 'cả ba' : f.lakes.map((l) => lake[l]).join(', '),
      ]),
    ).toEqual(table('Bảng cá'));
  });

  test('3 hồ, mỗi hồ cộng đúng 100%', () => {
    expect(LAKES.map((l) => [l.id, l.name, ...TIERS.map((t) => `${l.rates[t]}%`)])).toEqual(table('Bảng hồ').map((r) => r.slice(0, 7)));
    for (const l of LAKES) expect(TIERS.reduce((s, t) => s + l.rates[t], 0), l.id).toBe(100);
  });
});

test('BR5: phí vào hồ', () => {
  expect(LAKES.map((l) => [l.id, l.entryFee, l.unlockPrice, l.requiredRodId])).toEqual([
    ['lake_eco', 0, 0, null],
    ['lake_deep', 50, 500, null],
    ['lake_moon', 150, 5000, 'iron_rod'],
  ]);
});

test('BR9: hạng nào có tỉ lệ thì có 1–3 loài, xếp theo giá tăng dần', () => {
  for (const l of LAKES)
    for (const t of TIERS) {
      const prices = fishIn(l.id, t).map((f) => f.basePrice);
      expect(prices, `${l.id}/${t}`).toEqual([...prices].sort((a, b) => a - b));
      expect(prices.length <= 3 && (l.rates[t] === 0 || prices.length >= 1), `${l.id}/${t}`).toBe(true);
    }
});
