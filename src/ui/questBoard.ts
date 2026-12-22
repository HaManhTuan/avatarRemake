import { QUEST_BONUS, QUEST_REWARD, QUESTS_PER_DAY } from '../core/data/quests.ts';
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
      footer: [finished === QUESTS_PER_DAY ? `Đã nhận thêm ${xu(QUEST_BONUS)}. Mai có việc mới.` : `Xong cả ${QUESTS_PER_DAY} việc được thêm ${xu(QUEST_BONUS)}. Đã xong ${finished}/${QUESTS_PER_DAY}.`],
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
          h('strong', { class: 'row-state' }, ok ? `Đã nhận ${xu(QUEST_REWARD)}` : `Thưởng ${xu(QUEST_REWARD)}`),
        );
      }),
    ),
  );
};
