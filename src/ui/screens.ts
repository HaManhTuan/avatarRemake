import { SCENES } from '../core/data/scenes.ts';
import type { Command, GameView, NpcId } from '../core/types.ts';
import { fishShop } from './fishShop.ts';
import { foodShop } from './foodShop.ts';
import { type BagTab, inventory } from './inventory.ts';
import type { BuildPanel } from './panelHost.ts';
import { questBoard } from './questBoard.ts';
import { confirmReset, menu } from './menu.ts';
import { guide } from './guide.ts';
import { type DrawLook, outfitPanel } from './outfitPanel.ts';
import { type RodTab, rodShop } from './rodShop.ts';
import { leavePanel, routesPanel } from './routesPanel.ts';
import { type CopyState, statsPanel, statsText } from './statsPanel.ts';
import { confirmTrade, type Trade } from './trade.ts';

/** Tên nơi bán ở cảnh này: tên người bán, hoặc tên tiệm khi không có người đứng ngoài. */
export function shopName(view: GameView, shop: NpcId): string {
  const { npcs, targets } = SCENES[view.scene];
  return npcs.find((n) => n.id === shop)?.name ?? targets[shop]?.label?.text ?? '';
}

export interface ScreensProps {
  send: (command: Command) => void;
  onReset: () => void;
  drawLook: DrawLook;
}

/** Chọn màn hình cho bảng đang mở. Màn mới chỉ cần thêm ở đây. */
export function createScreens({ send, onReset, drawLook }: ScreensProps): BuildPanel {
  /** Mục đang xem của từng bảng; đóng bảng thì về mục đầu. */
  const START = { rodTab: 'rods' as RodTab, bagTab: 'bait' as BagTab, page: 0, copy: 'idle' as CopyState, trade: null as Trade | null };
  let at = { ...START };
  return (view, redraw) => {
    async function copyStats({ stats }: GameView): Promise<void> {
      const before = at;
      const ok = await copyText(statsText(stats.summary));
      // bảng đã đóng trong lúc chờ thì thôi
      if (at !== before) return;
      go({ copy: ok ? 'done' : 'manual' });
      if (ok) return;
      const text = document.querySelector<HTMLTextAreaElement>('#stats-text')!;
      text.focus({ preventScroll: true });
      text.select();
    }
    const go = (to: Partial<typeof START>) => ((at = { ...at, ...to }), redraw());
    const leave = (command: Command) => ((at = { ...START }), send(command));
    const onClose = () => leave({ type: 'closePanel' });
    const onAsk = (trade: Trade) => go({ trade });
    if (at.trade) {
      const { trade } = at;
      const back = () => go({ trade: null });
      // bỏ câu hỏi trước khi gửi lệnh: mua vé thì Game đóng bảng ngay, lần sau tới bến phải thấy bảng tuyến
      return confirmTrade(view, trade, () => (back(), send(trade.command)), back);
    }
    switch (view.openPanel!) {
      case 'routes':
        return routesPanel(view, send, onAsk);
      case 'leave':
        return leavePanel(send);
      case 'rod_shop':
        return rodShop({ view, title: shopName(view, 'rod_shop'), tab: at.rodTab, send, onAsk, onTab: (rodTab) => go({ rodTab }), onClose });
      case 'food_shop':
        return foodShop({ view, onAsk, onClose });
      case 'fish_shop':
        return fishShop({ view, onAsk, onClose });
      case 'inventory':
        return inventory({ view, tab: at.bagTab, send, onTab: (bagTab) => go({ bagTab }), onClose });
      case 'quests':
        return questBoard(view, onClose);
      case 'settings':
        return menu({ view, goTo: (panel) => (onClose(), send({ type: 'openPanel', panel })), onMute: (muted) => send({ type: 'setMuted', muted }), onClose });
      case 'reset':
        return confirmReset(send, onReset);
      case 'outfit':
        return outfitPanel({ look: view.player!, drawLook, onPick: ({ gender, outfitId }) => send({ type: 'setLook', gender, outfitId }), onClose });
      case 'guide': {
        const onDone = () => leave({ type: 'guideDone' });
        return guide({ page: at.page, inTown: view.scene === 'village', onPage: (page) => go({ page }), onDone, onBus: () => (onDone(), send({ type: 'walkTo', to: 'bus_stop' })) });
      }
      case 'stats':
        return statsPanel(view, at.copy, () => void copyStats(view), onClose);
    }
  };
}

const copyText = (text: string): Promise<boolean> =>
  Promise.resolve()
    // gọi trong then: trình duyệt cũ không có `clipboard` thì cũng chỉ là không chép được
    .then(() => navigator.clipboard.writeText(text))
    .then(() => true, () => false);
