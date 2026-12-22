// Những gì hiện đè lên cảnh trong một lượt câu: bảng chuỗi phím, rồi con cá vừa câu được.
import { FISH, type Tier } from '../core/data/fish.ts';
import type { GameView } from '../core/types.ts';
import { setAttr } from './dom.ts';
import { catchNotice, type CatchProps } from './notices.ts';
import { createQteBar } from './qteBar.ts';

const TIER_NAMES: Record<Tier, CatchProps['tier']> = { trash: 'Rác', common: 'Thường', good: 'Khá', rare: 'Hiếm', vip: 'VIP' };
/** Thông báo cá ở lại chừng này, lâu hơn pha kết quả cho kịp đọc. */
const NOTICE_MS = 3000;
/** Nhân vật đứng cao hơn mức này (hệ 480x240) thì bảng nằm nửa dưới, để không che mặt và tên. */
const HALF = 160;

export function createTurnOverlay(stage: HTMLElement) {
  const qte = createQteBar();
  let notice: { el: HTMLElement; until: number; scene: string } | null = null;
  const place = (el: HTMLElement, y: number) => setAttr(el, 'data-at', y < HALF ? 'bottom' : 'top');
  return (view: GameView, now: number): void => {
    if (view.qte) {
      place(qte.el, view.player!.y);
      qte.render(view.qte);
      if (!qte.el.isConnected) stage.append(qte.el);
    } else qte.el.remove();

    const fish = view.result?.fish;
    if (fish && !notice) {
      const species = FISH.find((f) => f.id === fish.speciesId)!;
      const el = catchNotice({ name: species.name, tier: TIER_NAMES[species.tier], weight: fish.weight, price: fish.value });
      place(el, view.player!.y);
      stage.append(el);
      notice = { el, until: now + NOTICE_MS, scene: view.scene };
    }
    // lượt mới hoặc đổi cảnh thì dọn ngay
    if (notice && (now >= notice.until || view.phase === 'waiting' || view.scene !== notice.scene)) {
      notice.el.remove();
      notice = null;
    }
  };
}
