// Thống kê chơi tại máy (FR25, BR18): tính số liệu từ các ngày đã ghi.
import type { DayStats } from './save.ts';
import type { Stats, StatsSummary } from './types.ts';

/** Số ngày đầu được tính riêng, vì chỉ số thành công của game chỉ xét khoảng này. */
export const FIRST_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

function sum(days: readonly DayStats[]): Stats {
  const sessions = days.reduce((n, d) => n + d.sessions, 0);
  const seconds = days.reduce((n, d) => n + d.activeSeconds, 0);
  // ngày chơi là ngày có ít nhất một lượt câu
  return { sessions, minutesPerSession: sessions ? seconds / 60 / sessions : 0, playDays: days.filter((d) => d.casts > 0).length };
}

/**
 * 14 ngày đầu tính từ ngày đầu tiên có quăng câu. Phiên thuộc về ngày nó mở, nên ngày đó không có
 * phiên nào nghĩa là phiên đã mở trước nửa đêm: lấy thêm ngày liền trước.
 */
export function summaryOf(days: Readonly<Record<string, DayStats>>): StatsSummary {
  const dates = Object.keys(days).sort();
  const from = dates.find((d) => days[d]!.casts > 0) ?? null;
  const age = (d: string) => (Date.parse(d) - Date.parse(from!)) / DAY_MS;
  const start = from !== null && !days[from]!.sessions ? -1 : 0;
  const first = from === null ? [] : dates.filter((d) => age(d) >= start && age(d) < FIRST_DAYS);
  return { from, all: sum(Object.values(days)), first14: sum(first.map((d) => days[d]!)) };
}
