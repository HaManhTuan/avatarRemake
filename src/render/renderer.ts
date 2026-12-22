import { type Box, drawArrow, drawCharacter, drawName, layoutOf, sceneArt, sceneProps } from '../art/index.ts';
import { SCENES } from '../core/data/scenes.ts';
import { SCENE_WIDTH } from '../core/index.ts';
import type { SceneId } from '../core/save.ts';
import type { GameView } from '../core/types.ts';
import { drawList } from './drawList.ts';
import { type Gait, scaleAt, stepGait } from './motion.ts';

export function createRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  /** Điểm ảnh thật trên mỗi đơn vị khung 960x480. */
  let px = canvas.width / (SCENE_WIDTH * 2);
  let gait: Gait | null = null;
  let scene: SceneId | null = null;
  let props = sceneProps(layoutOf(SCENES.village));
  let last = 0;
  return {
    resize(ratio: number): void {
      px = ratio;
      canvas.width = Math.round(SCENE_WIDTH * 2 * px);
      canvas.height = canvas.width / 2;
    },
    /** Trả ô của mọi tên và mũi tên đã vẽ. */
    draw(view: GameView, now: number): Box[] {
      // khung đầu có thể mang mốc giờ sớm hơn lần vẽ trước đó
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      const time = now / 1000;
      last = now;
      if (view.scene !== scene) {
        scene = view.scene;
        gait = null;
        props = sceneProps(layoutOf(SCENES[scene]));
      }
      gait = view.player && stepGait(gait, view, dt);
      const art = sceneArt(view.scene, px);
      const { sprites, labels } = drawList(view, props);
      ctx.setTransform(px, 0, 0, px, 0, 0);
      art.drawGround(ctx, time);
      for (const s of sprites) {
        if (s.kind === 'prop') art.drawProp(ctx, s.id);
        else {
          const at = { x: s.x * 2, y: s.y * 2, scale: scaleAt(s.y) };
          // người bán đồ câu quay mặt về phía hồ; mỗi người chớp mắt lệch nhịp nhau
          if (s.kind === 'npc') drawCharacter(ctx, s.id, at, { walked: 0, stride: 0, turn: s.id === 'rod_shop' ? -1 : 1, time: time + s.x });
          else drawCharacter(ctx, view.player!, at, { ...gait!, time });
        }
      }
      return labels.map((l) =>
        l.kind === 'target'
          ? drawArrow(ctx, l.text, l.x * 2, l.y * 2, time)
          : drawName(ctx, l.text, l.x * 2, l.y * 2 - 128 * scaleAt(l.y), l.kind === 'player' ? '#ffe34d' : undefined),
      );
    },
  };
}
