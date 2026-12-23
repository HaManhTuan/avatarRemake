import { h } from './dom.ts';
import { icon, type IconName } from './icons.ts';
import { panel } from './panel.ts';

const PAGES: { icon: IconName; title: string; lines: string[] }[] = [
  { icon: 'float', title: 'Đi và câu', lines: ['Bấm chuột vào mặt đất để đi tới đó.', 'Ở hồ, đứng sát mép nước hoặc trên cầu rồi bấm Space để quăng câu.'] },
  { icon: 'fish', title: 'Kéo cá', lines: ['Thấy dấu "!" thì bấm Space để giật cần.', 'Rồi bấm các phím mũi tên theo đúng thứ tự hiện ra, trước khi hết giờ. Sai 3 lần là cá sổng.'] },
  { icon: 'sell', title: 'Bán, mua và nghỉ', lines: ['Bán cá cho Thương Lái, lấy Xu mua cần và mồi ở Lão Ngư.', 'Hết sức thì ăn đồ của Cô Hàng Rong, hoặc ngồi gốc cây nghỉ không tốn Xu.'] },
  { icon: 'bus', title: 'Đi câu thôi!', lines: ['Bấm vào Bến xe ở phố để đón xe đi Hồ Sinh Thái, không mất tiền vé.', 'Muốn xem lại thì bấm nút "?" ở góc trên.'] },
];

export interface GuideProps {
  page: number;
  /** Đang ở phố thì trang cuối đưa luôn ra bến xe. */
  inTown: boolean;
  onPage: (page: number) => void;
  onDone: () => void;
  onBus: () => void;
}

/** Hướng dẫn (SCR2). Đóng lúc nào cũng được, không thưởng không phạt. */
export function guide(p: GuideProps): HTMLElement {
  const { icon: picture, title, lines } = PAGES[p.page]!;
  const last = p.page === PAGES.length - 1;
  const next = last ? (p.inTown ? ['Ra bến xe', p.onBus] as const : ['Chơi tiếp', p.onDone] as const) : (['Tiếp', () => p.onPage(p.page + 1)] as const);
  return panel(
    { title: `Hướng dẫn ${p.page + 1}/${PAGES.length}`, icon: 'help', closeLabel: last ? 'Đóng' : 'Bỏ qua', onClose: p.onDone },
    h('div', { class: 'guide' }, icon(picture, 7), h('div', {}, h('h3', {}, title), ...lines.map((t) => h('p', {}, t)))),
    h(
      'div',
      { class: 'panel-choices' },
      p.page > 0 && h('button', { type: 'button', 'data-key': 'back', click: () => p.onPage(p.page - 1) }, 'Trước'),
      h('button', { type: 'button', class: 'primary', 'data-key': 'next', 'data-focus': true, click: next[1] }, next[0]),
    ),
  );
}
