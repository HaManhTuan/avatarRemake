import { h, num, xu } from './dom.ts';
import { icon } from './icons.ts';

export interface CatchProps {
  name: string;
  tier: 'Rác' | 'Thường' | 'Khá' | 'Hiếm' | 'VIP';
  weight: number;
  price: number;
}

/** Kết quả lượt câu, hiện cạnh nhân vật, không che cảnh. */
export const catchNotice = (c: CatchProps) =>
  h(
    'div',
    { class: 'catch', role: 'status', 'data-tier': c.tier },
    icon('fish', 4),
    h('div', {}, h('b', { class: 'catch-name' }, c.name), h('span', {}, `Hạng ${c.tier}, ${num(c.weight)} kg`), h('span', { class: 'catch-price' }, icon('coin'), `Bán được ${xu(c.price)}`)),
  );
