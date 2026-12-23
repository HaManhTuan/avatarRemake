import { createGame, type Game, type GameStart } from '../../src/core/game.ts';
import { createSave, type Quest, type Save, type SceneId } from '../../src/core/save.ts';
import { QUESTS } from '../../src/core/data/quests.ts';
import { dayOf } from '../../src/core/clock.ts';
import type { Point, TargetId } from '../../src/core/types.ts';

export const doneQuests = (): Quest[] => QUESTS.slice(0, 3).map(({ type, target }) => ({ type, target, progress: target, rewarded: true }));

export const newSave = (change: (s: Save) => void = () => {}): Save => {
  const save = createSave({ name: 'Bờm_9x', gender: 'male', outfitId: 'male1' });
  // việc hôm nay đã xong hết, để test khác không dính tiền thưởng ngẫu nhiên
  save.quests = { date: dayOf(0), items: doneQuests(), bonusPaid: true };
  change(save);
  return save;
};

/** Game với đồng hồ tự chỉnh. Mặc định mở một bản lưu mới ở làng. */
export function startGame(options: { scene?: SceneId; change?: (s: Save) => void; start?: GameStart; rng?: () => number } = {}) {
  let now = 0;
  const start = options.start ?? {
    kind: 'save',
    save: newSave((s) => {
      s.location.sceneId = options.scene ?? 'village';
      options.change?.(s);
    }),
  };
  const game: Game = createGame({ start, clock: { mono: () => now, wall: () => 0 }, rng: options.rng ?? (() => 0.5) });
  const at = (): Point => ({ x: game.view().player!.x, y: game.view().player!.y });
  const wait = (ms: number) => ((now += ms), game.tick());
  /** Đi tới nơi rồi mới trả về. */
  const walk = (to: Point | TargetId) => (game.dispatch({ type: 'walkTo', to }), wait(60_000));
  /** Cho đồng hồ chạy mà không `tick`. */
  const advance = (ms: number) => void (now += ms);
  return { game, at, wait, walk, advance };
}
