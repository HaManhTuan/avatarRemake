/** Bảng cần câu (BR3). `extraMs` cộng vào thời gian QTE, `repairPrice` là Xu cho mỗi điểm độ bền. */
export const RODS = [
  { id: 'bamboo_old', name: 'Cần tre', price: 0, maxDurability: 30, extraMs: 0, rareBonusPct: 0, repairPrice: 1 },
  { id: 'bamboo_pro', name: 'Cần trúc', price: 500, maxDurability: 60, extraMs: 1200, rareBonusPct: 5, repairPrice: 2 },
  { id: 'iron_rod', name: 'Cần sắt', price: 3000, maxDurability: 100, extraMs: 2200, rareBonusPct: 10, repairPrice: 4 },
  { id: 'carbon_rod', name: 'Cần carbon', price: 12000, maxDurability: 150, extraMs: 3000, rareBonusPct: 15, repairPrice: 7 },
  { id: 'vip_rod', name: 'Cần VIP Hoàng Kim', price: 63000, maxDurability: 220, extraMs: 4000, rareBonusPct: 22, repairPrice: 12 },
] as const;
export type Rod = (typeof RODS)[number];
export type RodId = Rod['id'];
