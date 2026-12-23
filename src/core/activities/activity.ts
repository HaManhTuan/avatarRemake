import type { Qte } from '../qte.ts';
import type { Carry, CaughtFish, Save } from '../save.ts';
import type { Allowed, Arrow, Command, GameEvent, Outcome, PanelId, Point, TurnOutcome } from '../types.ts';
import type { Walker } from '../world.ts';

/** Trạng thái mọi hoạt động dùng chung. Chỉ Game và các hoạt động đụng tới. */
export interface State {
  save: Save | null;
  carry: Carry | null;
  panel: PanelId | null;
  walker: Walker;
  /** Lượt câu đang dở. */
  turn: Turn | null;
  /** Đang ngồi gốc cây: `counted` là phần đã đếm của nhịp hồi đang dở, tính tới mốc `since`; `null` là chưa đếm tiếp. */
  rest: { counted: number; since: number | null } | null;
  /** Tab đang bị ẩn. */
  hidden: boolean;
}

export interface Turn {
  phase: 'waiting' | 'bite' | 'qte' | 'result';
  /** Mốc đồng hồ đơn điệu kết thúc pha này. */
  until: number;
  float: Point;
  outcome?: TurnOutcome;
  /** Con cá đã cắn câu, có từ lúc cá cắn; ở pha kết quả chỉ còn khi thắng. */
  fish?: CaughtFish;
  qte?: Qte;
  /** Lúc quăng, để biết đã chờ cá bao lâu; có từ pha chờ và đi theo lượt. */
  castAt?: number;
  /** Có từ đầu QTE khi đang đói hoặc mệt: các phím đã bấm đang chờ được ghi nhận, `at` tăng dần (BR12). */
  delayed?: { key: Arrow; at: number }[];
}

export interface Rule<C extends Command> {
  /** Lệnh đã hết nghĩa (ví dụ tạo nhân vật lần hai): bỏ qua, không báo gì. */
  skip?(command: C): boolean;
  /** Không được đổi trạng thái: `view().can` cũng gọi hàm này. */
  can(command: C): Allowed;
  /** Chỉ được gọi khi `can` đã đồng ý. */
  run(command: C): Outcome;
}

/** Một mảng luật của game: các lệnh nó nhận và các mốc giờ của riêng nó. */
export interface Activity {
  rules: { [T in Command['type']]?: Rule<Command & { type: T }> };
  /** Xử lý mốc thời gian đã tới hạn. */
  tick?(): Outcome;
  /** Phản ứng với những gì vừa xảy ra ở mọi hoạt động, ví dụ đếm nhiệm vụ. Sự kiện nó trả về không quay lại đây nữa. */
  after?(events: readonly GameEvent[]): Outcome;
}

/** Lệnh dùng được ở bất cứ đâu, trừ giữa lượt câu. */
export const whenIdle = ({ save, turn }: State, check: (save: Save) => Allowed): Allowed =>
  turn ? { ok: false, reason: 'busy' } : save ? check(save) : { ok: false, reason: 'not_here' };

export const nothing = (): Outcome => ({ events: [], persist: false });
