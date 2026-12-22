import { describe, expect, test } from 'vitest';
import { createSave, parseSave, type Save } from '../../src/core/save.ts';

const fresh = () => createSave({ name: 'Bờm_9x', gender: 'male', outfitId: 'male1' });
const parsed = (change: (s: any) => void) => {
  const s = JSON.parse(JSON.stringify(fresh()));
  change(s);
  return parseSave(JSON.stringify(s));
};

test('BR2: bản lưu mới', () => {
  const s = fresh();
  expect(s).toMatchObject({
    version: 1,
    profile: { name: 'Bờm_9x', gender: 'male', outfitId: 'male1' },
    currency: { xu: 500 },
    stats: { stamina: 100, hunger: 100 },
    location: { sceneId: 'village', unlockedLakes: ['lake_eco'] },
    equipment: { equippedRodId: 'bamboo_old', rods: { bamboo_old: 30 }, selectedBaitId: 'rice', baits: { rice: 10, worm: 2, shrimp: 0, vip_bait: 0 } },
    foodBag: [],
    basket: [],
    records: { totalCaught: 0, totalMissed: 0, heaviestFishKg: 0 },
  });
});

test('ghi rồi đọc lại thì giữ nguyên', () => {
  const s: Save = fresh();
  s.location.sceneId = 'lake_deep';
  s.equipment.rods.bamboo_pro = 41;
  s.basket.push({ speciesId: 'ca_ro', weight: 0.85, value: 42 });
  s.quests = { date: '2026-12-22', bonusPaid: false, items: [{ type: 'catch_at_lake', target: 5, progress: 3, lakeId: 'lake_eco', rewarded: false }] };
  s.telemetry.days['2026-12-22'] = { sessions: 1, activeSeconds: 90, casts: 4 };
  expect(parseSave(JSON.stringify(s))).toEqual(s);
});

test('TC-T3.2: bản lưu v1 thiếu trường thêm sau vẫn đọc được, trường lạ bị bỏ qua', () => {
  const s = parsed((s) => {
    delete s.settings.guideSeen;
    delete s.telemetry.sessionDay;
    delete s.equipment.baits.vip_bait;
    s.laLung = 1;
  });
  expect(s).toEqual(fresh());
});

describe('TC-T3.3: parseSave từ chối, không ném lỗi', () => {
  const fish = { speciesId: 'ca_ro', weight: 0.85, value: 42 };
  const bad: [string, (s: any) => void][] = [
    ['Xu âm', (s) => (s.currency.xu = -1)],
    ['Xu lẻ', (s) => (s.currency.xu = 1.5)],
    ['Xu là chuỗi', (s) => (s.currency.xu = '500')],
    ['giỏ 21 con', (s) => (s.basket = Array(21).fill(fish))],
    ['cá lạ', (s) => (s.basket = [{ ...fish, speciesId: 'ca_voi' }])],
    ['cân nặng ngoài khoảng', (s) => (s.basket = [{ ...fish, weight: 9 }])],
    ['túi 11 món', (s) => (s.foodBag = Array(11).fill('water'))],
    ['món lạ', (s) => (s.foodBag = ['pho'])],
    ['mã cần lạ', (s) => (s.equipment.rods.gay = 10)],
    ['mã cần trùng tên có sẵn của object', (s) => (s.equipment.rods.constructor = 10)],
    ['cần đang dùng chưa có', (s) => (s.equipment.equippedRodId = 'vip_rod')],
    ['mất Cần tre', (s) => (s.equipment = { ...s.equipment, equippedRodId: 'iron_rod', rods: { iron_rod: 1 } })],
    ['độ bền vượt mức', (s) => (s.equipment.rods.bamboo_old = 31)],
    ['mồi âm', (s) => (s.equipment.baits.rice = -1)],
    ['mồi đang chọn lạ', (s) => (s.equipment.selectedBaitId = 'dat')],
    ['thể lực 101', (s) => (s.stats.stamina = 101)],
    ['cảnh lạ', (s) => (s.location.sceneId = 'sao_hoa')],
    ['mất Hồ Sinh Thái', (s) => (s.location.unlockedLakes = ['lake_deep'])],
    ['tên quá ngắn', (s) => (s.profile.name = 'A')],
    ['bộ đồ khác giới tính', (s) => (s.profile.outfitId = 'female1')],
    ['thiếu trường gốc', (s) => delete s.currency],
    ['trường gốc là null', (s) => (s.stats = null)],
    ['phiên bản khác', (s) => (s.version = 2)],
    ['nhiệm vụ lạ', (s) => (s.quests.items = [{ type: 'ngu', target: 1, progress: 0, rewarded: false }])],
    ['thống kê âm', (s) => (s.telemetry.days = { '2026-12-22': { sessions: -1, activeSeconds: 0, casts: 0 } })],
  ];
  test.each(bad)('%s', (_, change) => expect(parsed(change)).toBeNull());
  test.each(['', '{', 'null', '[]', '1', '"a"', '{}'])('chuỗi %j', (raw) => expect(parseSave(raw)).toBeNull());
});
