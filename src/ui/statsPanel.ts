import type { GameView, Stats, StatsSummary } from '../core/types.ts';
import { BUILD } from './build.ts';
import { h, num } from './dom.ts';
import { panel } from './panel.ts';

/** `manual`: trình duyệt không cho chép, người chơi tự chép từ khung chữ. */
export type CopyState = 'idle' | 'done' | 'manual';

/** Số có nhiều nhất một chữ số lẻ, ví dụ 18 hoặc 12,5. */
const short = (n: number) => num(Math.round(n * 10) / 10);
const vnDay = (date: string) => date.split('-').reverse().join('/');
const line = (s: Stats) => `${num(s.sessions)} phiên, trung bình ${short(s.minutesPerSession)} phút mỗi phiên, chơi ${num(s.playDays)} ngày`;

/** Chữ người chơi gửi lại. Không có tên nhân vật. */
export const statsText = ({ from, first14, all }: StatsSummary, build = BUILD): string =>
  [`Thống kê Khu Câu Cá (bản ${build})`, `14 ngày đầu${from ? ` từ ${vnDay(from)}` : ''}: ${line(first14)}`, `Tất cả: ${line(all)}`].join('\n');

/** Thống kê (SCR12): số liệu chơi trên máy này và kỷ lục của ván đang chơi. */
export function statsPanel({ stats }: Pick<GameView, 'stats'>, copy: CopyState, onCopy: () => void, onClose: () => void): HTMLElement {
  const { summary } = stats;
  const row = (name: string, s: Stats) => h('tr', {}, h('th', { scope: 'row' }, name), ...[num(s.sessions), short(s.minutesPerSession), num(s.playDays)].map((v) => h('td', {}, v)));
  const record = (name: string, value: string) => h('div', {}, h('dt', {}, name), h('dd', {}, value));
  return panel(
    { title: 'Thống kê', icon: 'chart', onClose, footer: ['Số liệu chỉ nằm trên máy này, game không tự gửi đi.', h('span', { class: 'foot-side' }, `Bản ${BUILD}`)] },
    h(
      'table',
      { class: 'stats' },
      h('thead', {}, h('tr', {}, h('td', {}), ...['Số phiên', 'Phút mỗi phiên', 'Số ngày chơi'].map((t) => h('th', { scope: 'col' }, t)))),
      h('tbody', {}, row('14 ngày đầu', summary.first14), row('Từ trước tới nay', summary.all)),
    ),
    h('dl', { class: 'records' }, record('Cá đã câu', num(stats.totalCaught)), record('Cá sổng', num(stats.totalMissed)), record('Con nặng nhất', `${num(stats.heaviestFishKg)} kg`)),
    copy === 'manual'
      ? h('div', { class: 'copy-manual' }, h('label', { for: 'stats-text' }, 'Trình duyệt không cho chép tự động. Bấm Ctrl+C (máy Mac: ⌘C) để chép:'), h('textarea', { id: 'stats-text', 'data-key': 'stats-text', rows: 4, readonly: true }, statsText(summary)))
      : h('div', { class: 'panel-choices' }, h('button', { type: 'button', class: 'primary', 'data-key': 'copy', click: onCopy }, copy === 'done' ? 'Đã chép, dán vào tin nhắn nhé' : 'Sao chép thống kê')),
  );
}
