import { QUEST_BONUS, QUEST_REWARD, QUESTS_PER_DAY } from '../core/data/quests.ts';
import { sceneName } from '../core/data/scenes.ts';
import type { Quest } from '../core/save.ts';
import type { GameView } from '../core/types.ts';
import { h, num, xu } from './dom.ts';
import { panel } from './panel.ts';

/** Tên việc như người chơi đọc, ví dụ "Câu 5 con ở Hồ Tròn". */
export function questTitle({ type, target, lakeId }: Quest): string {
  switch (type) {
    case 'catch_any':
      return `Câu ${target} con bất kỳ`;
    case 'catch_good':
      return `Câu ${target} con hạng Khá`;
    case 'catch_rare':
      return `Câu ${target} con Hiếm hoặc VIP`;
    case 'sell_xu':
      return `Bán cá được ${xu(target)}`;
    case 'perfect_qte':
      return `Thắng ${target} lượt không sai phím`;
    case 'catch_at_lake':
      return `Câu ${target} con ở ${sceneName(lakeId!)}`;
  }
}

/** Nhiệm vụ hằng ngày (SCR10). */
export function questBoard({ quests }: Pick<GameView, 'quests'>, onClose: () => void): HTMLElement {
  const finished = quests.items.filter((q) => q.rewarded).length;
  return panel(
    {
      title: 'Nhiệm vụ hôm nay',
      icon: 'quest',
      onClose,
      footer: [quests.bonusPaid ? `Đã nhận thêm ${xu(QUEST_BONUS)}. Mai có việc mới.` : `Xong cả ${QUESTS_PER_DAY} việc được thêm ${xu(QUEST_BONUS)}. Đã xong ${finished}/${QUESTS_PER_DAY}.`],
    },
    h(
      'ul',
      { class: 'list' },
      ...quests.items.map((q) =>
        h(
          'li',
          { class: 'row quest', 'data-done': String(q.rewarded) },
          h('div', { class: 'row-text' }, h('b', {}, questTitle(q)), h('progress', { value: q.progress, max: q.target, 'aria-label': questTitle(q) }), h('span', {}, `${num(q.progress)}/${num(q.target)}`)),
          h('strong', { class: 'row-state' }, q.rewarded ? `Đã nhận ${xu(QUEST_REWARD)}` : `Thưởng ${xu(QUEST_REWARD)}`),
        ),
      ),
    ),
  );
}
