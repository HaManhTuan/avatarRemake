import type { LakeId } from '../data/lakes.ts';
import type { Carry, Save } from '../save.ts';
import type { Allowed, Command, Outcome, PanelId } from '../types.ts';
import type { Walker } from '../world.ts';

/** Trạng thái mọi hoạt động dùng chung. Chỉ Game và các hoạt động đụng tới. */
export interface State {
  save: Save | null;
  carry: Carry | null;
  /** `lake` chỉ có ở bảng phí của cổng hồ. */
  panel: { id: PanelId; lake: LakeId | null } | null;
  walker: Walker;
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
}

export const nothing = (): Outcome => ({ events: [], persist: false });
