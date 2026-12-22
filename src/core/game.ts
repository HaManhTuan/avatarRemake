import type { Command, GameView, Outcome } from './types.ts';

/** Cửa duy nhất vào luật game. Phần hiện thực bắt đầu từ T4. */
export interface Game {
  /** Xử lý mọi mốc thời gian đã tới hạn, rồi chạy lệnh. Lệnh bị từ chối không đổi trạng thái. */
  dispatch(command: Command): Outcome;
  tick(): Outcome;
  view(): GameView;
}
