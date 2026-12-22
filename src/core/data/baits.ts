export const BAIT_PACK = 5;

/** Bảng mồi (BR3). `packPrice` là giá gói 5 mồi; `null` là không bán, chỉ xin được khi hết. */
export const BAITS = [
  { id: 'rice', name: 'Mồi cơm', packPrice: null, waitCutPct: 0, rareBonusPct: 0 },
  { id: 'worm', name: 'Mồi trùn', packPrice: 50, waitCutPct: 15, rareBonusPct: 10 },
  { id: 'shrimp', name: 'Mồi tép', packPrice: 150, waitCutPct: 30, rareBonusPct: 22 },
  { id: 'vip_bait', name: 'Mồi VIP', packPrice: 200, waitCutPct: 45, rareBonusPct: 38 },
] as const;
export type Bait = (typeof BAITS)[number];
export type BaitId = Bait['id'];
