import type { BaitId } from './data/baits.ts';
import type { FoodId } from './data/foods.ts';
import type { LakeId } from './data/lakes.ts';
import type { RodId } from './data/rods.ts';
import type { Carry, CaughtFish, DayStats, Gender, Profile, Quest, Save, SceneId } from './save.ts';

export type Arrow = 'up' | 'down' | 'left' | 'right';
export type Facing = 'left' | 'right';
export interface Point {
  x: number;
  y: number;
}

export type NpcId = 'rod_shop' | 'food_shop' | 'fish_shop';
/** Vật thể click được trong cảnh; đi tới nơi thì tương tác. */
export type TargetId = NpcId | 'tree' | 'quest_board' | 'bus_stop';
export type PanelId = NpcId | 'routes' | 'leave' | 'quests' | 'inventory' | 'stats' | 'outfit' | 'settings' | 'reset' | 'guide';

export type Command =
  | { type: 'createProfile'; name: string; gender: Gender; outfitId: string }
  | { type: 'setLook'; gender: Gender; outfitId: string }
  | { type: 'walkTo'; to: Point | TargetId }
  | { type: 'openPanel'; panel: PanelId }
  | { type: 'closePanel' }
  | { type: 'enterLake'; lakeId: LakeId; pay: 'once' | 'forever' }
  /** Về phố khi đang dùng vé lượt, sau khi đã được hỏi. */
  | { type: 'leaveLake' }
  | { type: 'cast' }
  | { type: 'hook' }
  | { type: 'qteKey'; key: Arrow }
  | { type: 'buyRod' | 'equipRod' | 'repairRod'; rodId: RodId }
  | { type: 'buyBait' | 'selectBait'; baitId: BaitId }
  | { type: 'claimRice' }
  | { type: 'buyFood'; foodId: FoodId; use: 'now' | 'bag' }
  | { type: 'eatFromBag'; index: number }
  | { type: 'sellFish'; index: number }
  | { type: 'sellAll' }
  | { type: 'setMuted'; muted: boolean }
  | { type: 'guideDone' }
  | { type: 'reset' }
  | { type: 'userActive' }
  | { type: 'visibilityChanged'; visible: boolean };

export type RejectReason =
  | 'name_length' | 'name_chars' | 'not_enough_xu' | 'need_rod' | 'moving' | 'not_at_spot' | 'no_bait' | 'rod_broken' | 'no_stamina'
  | 'basket_full' | 'bag_full' | 'basket_empty' | 'already_owned' | 'rice_not_empty' | 'nothing_to_repair' | 'busy' | 'panel_open' | 'not_here' | 'no_such_item';

/** Đi đâu để có chỗ câu, khi `not_at_spot`. */
export type SpotHint = 'shore' | 'shore_or_bridge' | 'cape' | 'bus';

export interface Rejection {
  reason: RejectReason;
  hint?: SpotHint;
  /** Số Xu còn thiếu, khi `not_enough_xu`. */
  missing?: number;
  /** Cần phải có, khi `need_rod`. */
  rodId?: RodId;
}
export type Allowed = { ok: true } | ({ ok: false } & Rejection);

export type TurnOutcome = 'won' | 'lost' | 'missed';

export type GameEvent =
  | { type: 'profileCreated' }
  | { type: 'arrived'; at: TargetId | null }
  | { type: 'sceneChanged'; scene: SceneId }
  | { type: 'castStarted' }
  | { type: 'bite' }
  | { type: 'qteStarted' }
  | { type: 'keyAccepted'; key: Arrow }
  | { type: 'keyWrong'; key: Arrow }
  /** `fish` và `perfect` (không sai phím nào) chỉ có khi thắng. */
  | { type: 'turnEnded'; outcome: TurnOutcome; fish?: CaughtFish; perfect?: boolean }
  | { type: 'xuChanged'; delta: number }
  | { type: 'statsChanged' }
  /** Vừa ăn hoặc uống xong; `stamina` và `hunger` là số thật được cộng. */
  | { type: 'ate'; foodId: FoodId; stamina: number; hunger: number }
  | { type: 'bagChanged' }
  | { type: 'gearChanged' }
  | { type: 'questsRolled' }
  | { type: 'questProgress'; index: number }
  /** `bonus` có khi đây là việc cuối cùng trong ngày. */
  | { type: 'questDone'; index: number; reward: number; bonus?: number }
  | { type: 'resetDone'; carry: Carry }
  | ({ type: 'rejected'; command: Command['type'] } & Rejection);

export interface Outcome {
  events: GameEvent[];
  /** Phải ghi bản lưu ngay. */
  persist: boolean;
}

export type Phase = 'noProfile' | 'free' | 'walking' | 'panelOpen' | 'resting' | 'waiting' | 'bite' | 'qte' | 'result';
export type Expression = 'IDLE_NORMAL' | 'IDLE_YAWN' | 'TIRED_HUNGRY' | 'BITE_SHOCK' | 'CATCH_HAPPY' | 'CATCH_FAIL' | 'RESTING_TREE';
export type Bubble = 'zzz' | 'food' | 'water' | 'bite' | 'happy' | 'sad' | null;
/** Đúng một biểu cảm và bong bóng của nó (BR13). */
export interface Mood {
  expression: Expression;
  bubble: Bubble;
}

/** Một tuyến xe (BR5). `free` là vào không mất phí: hồ miễn phí hoặc đã mở mãi. */
export interface Route {
  lakeId: LakeId;
  once: number;
  forever: number;
  free: boolean;
  requiredRodId: RodId | null;
}

/** Lần sửa kế tiếp của một cần đã có (BR14). `points` bằng 0 là còn nguyên hoặc không đủ Xu cho 1 điểm. */
export interface RepairOffer {
  rodId: RodId;
  points: number;
  price: number;
  free: boolean;
}

/** Số liệu chơi của một khoảng ngày. */
export interface Stats {
  sessions: number;
  minutesPerSession: number;
  playDays: number;
}
/** `from` là ngày chơi đầu tiên; `null` là chưa có ngày chơi nào. */
export interface StatsSummary {
  from: string | null;
  all: Stats;
  first14: Stats;
}

/** Trạng thái chỉ đọc cho Renderer và UI. Tọa độ theo hệ 480x240. */
export interface GameView {
  phase: Phase;
  scene: SceneId;
  /** `walked` là quãng đường cộng dồn, `speed` là đơn vị mỗi giây; hình bước chân suy ra từ hai số này. */
  player: Readonly<Profile & Point & { facing: Facing; walked: number; speed: number }> | null;
  float: Readonly<Point> | null;
  mood: Readonly<Mood>;
  openPanel: PanelId | null;
  /** Các tuyến xe từ phố; rỗng khi chưa có nhân vật. */
  routes: readonly Route[];
  hud: Readonly<{
    xu: number; stamina: number; hunger: number; durability: number; maxDurability: number;
    baitId: BaitId; baitCount: number; basketCount: number; sceneName: string;
  }> | null;
  qte: Readonly<{ keys: readonly Arrow[]; index: number; totalMs: number; leftMs: number; mistakes: number; slowed: boolean }> | null;
  result: Readonly<{ outcome: TurnOutcome; fish?: CaughtFish }> | null;
  gear: Readonly<Save['equipment']> | null;
  /** Các cần đã có, theo thứ tự bảng cần. */
  repair: readonly RepairOffer[];
  bag: readonly FoodId[];
  basket: readonly CaughtFish[];
  quests: Readonly<{ items: readonly Quest[]; bonusPaid: boolean }>;
  stats: Readonly<Save['records'] & { days: Readonly<Record<string, DayStats>>; summary: StatsSummary }>;
  settings: Readonly<Save['settings']>;
  can(command: Command): Allowed;
}
