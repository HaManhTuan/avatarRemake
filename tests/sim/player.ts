import { createGame, type Game } from '../../src/core/game.ts';
import { FOODS } from '../../src/core/data/foods.ts';
import type { LakeId } from '../../src/core/data/lakes.ts';
import { BASKET_MAX, LOW_STAT } from '../../src/core/data/limits.ts';
import { RODS } from '../../src/core/data/rods.ts';
import { SCENES } from '../../src/core/data/scenes.ts';
import type { Rng } from '../../src/core/rng.ts';
import type { Save } from '../../src/core/save.ts';
import type { Arrow, Command, Point, TargetId } from '../../src/core/types.ts';
import { nearSpot } from '../../src/core/world.ts';

/** Đi từ đầu này tới đầu kia cảnh nào cũng xong trong chừng này. */
const WALK_MS = 60_000;
/** Phím trễ lâu nhất khi đói hoặc mệt, và lúc hiện kết quả. */
const [DELAY_MS, RESULT_MS] = [320, 1500];
/** Ngắn hơn khoảng cá cắn được (2,5 giây) nên không bao giờ lỡ giật. */
const LOOK_MS = 2000;
const ARROWS: Arrow[] = ['up', 'down', 'left', 'right'];

/** Người chơi máy: chỉ gửi lệnh vào Game thật và tự tua đồng hồ. */
export function createPlayer(save: Save, rng: Rng) {
  let now = 0;
  const game: Game = createGame({ start: { kind: 'save', save }, clock: { mono: () => now, wall: () => 0 }, rng });
  const view = () => game.view();
  const wait = (ms: number) => ((now += ms), game.tick());

  /** Gửi lệnh nếu được phép. */
  function tryDo(command: Command): boolean {
    if (!view().can(command).ok) return false;
    game.dispatch(command);
    return true;
  }
  function goTo(to: Point | TargetId): void {
    game.dispatch({ type: 'closePanel' });
    game.dispatch({ type: 'walkTo', to });
    wait(WALK_MS);
  }
  /** Tới một nơi, làm việc ở bảng của nó rồi đóng lại. */
  function visit(place: TargetId, ...commands: Command[]): void {
    goTo(place);
    for (const command of commands) tryDo(command);
    game.dispatch({ type: 'closePanel' });
  }
  function rideTo(lakeId: LakeId, pay: 'once' | 'forever'): boolean {
    if (view().scene === lakeId) return true;
    if (view().scene !== 'village') {
      goTo('bus_stop');
      tryDo({ type: 'leaveLake' });
    }
    goTo('bus_stop');
    const ok = tryDo({ type: 'enterLake', lakeId, pay });
    game.dispatch({ type: 'closePanel' });
    return ok;
  }
  /** Ra chỗ câu gần nhất, nếu chưa đứng ở đó. */
  function toSpot(): void {
    game.dispatch({ type: 'closePanel' });
    const { scene, player, can } = view();
    const cast = can({ type: 'cast' });
    if (scene === 'village' || cast.ok || cast.reason !== 'not_at_spot') return;
    goTo(nearSpot(SCENES[scene], player!).stand);
  }
  /** Chơi trọn một lượt: thắng thì bấm đúng hết, thua thì sai ba lần. Trả `false` khi không quăng được. */
  function fish(win: boolean): boolean {
    if (!tryDo({ type: 'cast' })) return false;
    while (view().phase === 'waiting') wait(LOOK_MS);
    game.dispatch({ type: 'hook' });
    const { keys } = view().qte!;
    const pressed = win ? keys : Array.from({ length: 3 }, () => ARROWS.find((a) => a !== keys[0])!);
    for (const key of pressed) game.dispatch({ type: 'qteKey', key });
    wait(DELAY_MS);
    wait(RESULT_MS);
    return true;
  }
  return { game, view, wait, tryDo, goTo, visit, rideTo, toSpot, fish };
}
export type Player = ReturnType<typeof createPlayer>;

/** Mọi cách thoát kẹt không tốn gì: bán cá, xin mồi, sửa cần, đổi cần, nghỉ 60 giây (NFR5). */
export function recover(p: Player): boolean {
  if (p.view().scene === 'village') p.rideTo('lake_eco', 'once');
  p.visit('fish_shop', { type: 'sellAll' });
  p.visit(
    'rod_shop',
    { type: 'claimRice' },
    { type: 'selectBait', baitId: 'rice' },
    { type: 'repairRod', rodId: 'bamboo_old' },
    { type: 'equipRod', rodId: 'bamboo_old' },
  );
  p.goTo('tree');
  p.wait(60_000);
  p.toSpot();
  return p.view().can({ type: 'cast' }).ok;
}

const pick = <T>(from: readonly T[], rng: Rng): T => from[Math.floor(rng() * from.length)]!;

/** Một việc hợp lệ ngẫu nhiên giữa hai lượt câu, kể cả việc tiêu hoang. */
export function doSomething(p: Player, rng: Rng): void {
  const { gear, bag, scene } = p.view();
  const rodId = pick(RODS, rng).id;
  const baitId = pick(['rice', 'worm', 'shrimp', 'vip_bait'] as const, rng);
  const lakeId = pick(['lake_eco', 'lake_deep', 'lake_moon'] as const, rng);
  const pay = pick(['once', 'forever'] as const, rng);
  const at = (place: TargetId, ...commands: Command[]) => () => void (SCENES[scene].targets[place] && p.visit(place, ...commands));
  pick(
    [
      () => void p.rideTo(lakeId, pay),
      at('rod_shop', { type: 'buyRod', rodId }, { type: 'equipRod', rodId }),
      at('rod_shop', { type: 'buyBait', baitId }, { type: 'selectBait', baitId }),
      at('rod_shop', { type: 'repairRod', rodId: gear!.equippedRodId }),
      at('rod_shop', { type: 'claimRice' }),
      at('food_shop', { type: 'buyFood', foodId: pick(FOODS, rng).id, use: pick(['now', 'bag'] as const, rng) }),
      at('fish_shop', { type: 'sellFish', index: 0 }),
      at('fish_shop', { type: 'sellAll' }),
      () => void (bag.length && p.tryDo({ type: 'eatFromBag', index: 0 })),
      () => void p.tryDo({ type: 'selectBait', baitId }),
      () => void p.tryDo({ type: 'equipRod', rodId }),
    ],
    rng,
  )();
}

/** Thứ cần mua, rẻ trước (TC-T21.2). */
export const GOALS = [
  { price: 500, rodId: 'bamboo_pro' },
  { price: 500, lakeId: 'lake_deep' },
  { price: 3000, rodId: 'iron_rod' },
  { price: 5000, lakeId: 'lake_moon' },
  { price: 12_000, rodId: 'carbon_rod' },
  { price: 63_000, rodId: 'vip_rod' },
] as const;

const CHEAPEST = FOODS.reduce((a, b) => (a.price / a.stamina <= b.price / b.stamina ? a : b));

/** Chơi tới khi mua hết. Trả về số lượt câu đã dùng. */
export function buyEverything(p: Player, rng: Rng, winRate: number): number {
  let turns = 0;
  p.rideTo('lake_eco', 'once');
  for (const goal of GOALS) {
    for (;;) {
      const { hud, basket, gear } = p.view();
      const worth = hud!.xu + basket.reduce((sum, f) => sum + f.value, 0);
      // chừa đủ Xu cho một lần ăn, để mua xong vẫn câu tiếp được
      const enough = worth >= goal.price + CHEAPEST.price;
      if (enough || basket.length === BASKET_MAX || hud!.stamina < LOW_STAT || hud!.durability <= 2 || !hud!.baitCount) {
        p.visit('fish_shop', { type: 'sellAll' });
        p.visit('rod_shop', { type: 'selectBait', baitId: 'rice' }, { type: 'claimRice' }, { type: 'repairRod', rodId: gear!.equippedRodId });
        if (p.view().hud!.stamina < LOW_STAT) p.visit('food_shop', { type: 'buyFood', foodId: CHEAPEST.id, use: 'now' });
        if (p.view().hud!.xu >= goal.price + CHEAPEST.price) break;
      }
      p.toSpot();
      if (p.fish(rng() < winRate)) turns++;
      else if (!recover(p)) throw new Error(`Kẹt sau ${turns} lượt: ${JSON.stringify(p.view().hud)}`);
      if (turns > 5000) throw new Error('Quá 5.000 lượt mà chưa mua hết');
    }
    if ('rodId' in goal) p.visit('rod_shop', { type: 'buyRod', rodId: goal.rodId }, { type: 'equipRod', rodId: goal.rodId });
    else p.rideTo(goal.lakeId, 'forever');
  }
  return turns;
}

