/** Các con số dùng chung cho luật, bản lưu và giao diện. */
export const START_XU = 500;
export const STAT_MAX = 100;
/** Dưới mức này là đói hoặc mệt (BR12). */
export const LOW_STAT = 25;
export const isHungry = ({ hunger }: { hunger: number }): boolean => hunger < LOW_STAT;
export const isTired = ({ stamina }: { stamina: number }): boolean => stamina < LOW_STAT;
export const BASKET_MAX = 20;
/** Sai tới lần này là mất cá (BR9). */
export const QTE_MAX_MISTAKES = 3;
export const BAG_MAX = 10;
export const OUTFITS_PER_GENDER = 3;
