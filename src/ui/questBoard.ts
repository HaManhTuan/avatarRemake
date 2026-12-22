import { h, num, xu } from './dom.ts';
import { panel } from './panel.ts';

export interface QuestRow {
  title: string;
  done: number;
  target: number;
}
export const questBoard = (quests: QuestRow[], onClose: () => void) => {
  const finished = quests.filter((q) => q.done >= q.target).length;
  return panel(
    {
      title: 'Nhiệm vụ hôm nay',
      icon: 'quest',
      onClose,
      footer: [finished === 3 ? 'Đã nhận thêm 200 Xu. Mai có việc mới.' : `Xong cả 3 việc được thêm ${xu(200)}. Đã xong ${finished}/3.`],
    },
    h(
      'ul',
      { class: 'list' },
      ...quests.map((q) => {
        const n = Math.min(q.done, q.target);
        const ok = n === q.target;
        return h(
          'li',
          { class: 'row quest', 'data-done': String(ok) },
          h('div', { class: 'row-text' }, h('b', {}, q.title), h('progress', { value: n, max: q.target, 'aria-label': q.title }), h('span', {}, `${num(n)}/${num(q.target)}`)),
          h('strong', { class: 'row-state' }, ok ? `Đã nhận ${xu(100)}` : `Thưởng ${xu(100)}`),
        );
      }),
    ),
  );
};
