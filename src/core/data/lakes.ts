/** Bảng hồ (BR4) và phí vào (BR5). `rates` tính bằng phần trăm. */
export const LAKES = [
  { id: 'lake_eco', name: 'Hồ Sinh Thái', rates: { trash: 5, common: 60, good: 30, rare: 5, vip: 0 }, entryFee: 0, unlockPrice: 0, requiredRodId: null },
  { id: 'lake_deep', name: 'Hồ Hoàng Hôn', rates: { trash: 5, common: 30, good: 40, rare: 20, vip: 5 }, entryFee: 50, unlockPrice: 500, requiredRodId: null },
  { id: 'lake_moon', name: 'Hồ Nguyệt Quang', rates: { trash: 5, common: 25, good: 42, rare: 22, vip: 6 }, entryFee: 150, unlockPrice: 5000, requiredRodId: 'iron_rod' },
] as const;
export type Lake = (typeof LAKES)[number];
export type LakeId = Lake['id'];
