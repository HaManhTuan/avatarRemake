// Một lượt câu tới QTE với đồng hồ và nguồn ngẫu nhiên chỉnh được giữa chừng.
import type { Save } from '../../src/core/save.ts';
import type { Arrow } from '../../src/core/types.ts';
import { startGame } from './game.ts';

export function turnGame(change: (s: Save) => void = () => {}) {
  /** Giá trị rng trả về; đổi trước mỗi bước để chọn phím và độ trễ. */
  const rng = { value: 0.5, queue: [] as number[] };
  const { game, wait } = startGame({ scene: 'lake_eco', change, rng: () => rng.queue.shift() ?? rng.value });
  game.dispatch({ type: 'walkTo', to: { x: 240, y: 143 } });
  wait(60_000);
  /** Quăng rồi chờ tới lúc cá cắn. */
  function bite() {
    game.dispatch({ type: 'cast' });
    while (game.view().phase === 'waiting') wait(10);
  }
  /** Giật; `keys` là số rng cho từng mũi tên: 0 ↑, 0.3 ↓, 0.6 ←, 0.9 →. */
  function hook(keys: number[] = []) {
    bite();
    rng.queue.push(...keys);
    rng.value = 0;
    game.dispatch({ type: 'hook' });
    rng.value = 0.5;
  }
  const press = (key: Arrow) => game.dispatch({ type: 'qteKey', key });
  const qte = () => game.view().qte!;
  return { game, wait, bite, hook, press, qte, rng };
}
