import { type Box, drawArrow, drawBus, drawCharacter, drawName, layoutOf, sceneArt, sceneProps } from '../art/index.ts';
import { SCENES } from '../core/data/scenes.ts';
import { SCENE_HEIGHT, SCENE_WIDTH } from '../core/index.ts';
import { nearSpot } from '../core/world.ts';
import type { SceneId } from '../core/save.ts';
import type { GameView, Point } from '../core/types.ts';
import { drawList } from './drawList.ts';
import { drawBite, drawFloat, drawRipples } from './fishingLine.ts';
import { type Gait, scaleAt, stepGait } from './motion.ts';
import { type Ride, rideAt, stepRide } from './ride.ts';
import { skyAt } from './sky.ts';

export function createRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  /** Điểm ảnh thật trên mỗi đơn vị khung 960x480. */
  let px = canvas.width / (SCENE_WIDTH * 2);
  let gait: Gait | null = null;
  let scene: SceneId | null = null;
  let props = sceneProps(layoutOf(SCENES.village));
  let ride: Ride | null = null;
  let prev: GameView | null = null;
  let last = 0;
  return {
    resize(ratio: number): void {
      px = ratio;
      canvas.width = Math.round(SCENE_WIDTH * 2 * px);
      canvas.height = canvas.width / 2;
    },
    /** Xe đang chạy thì người chơi không điều khiển được. */
    riding: () => ride !== null,
    /** `hour` là giờ trên máy, dạng số lẻ. Trả ô của mọi tên và mũi tên đã vẽ. */
    draw(view: GameView, now: number, hour: number): Box[] {
      // khung đầu có thể mang mốc giờ sớm hơn lần vẽ trước đó
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      const time = now / 1000;
      last = now;
      ride = stepRide(ride, prev, view, dt);
      prev = view;
      // chưa tới nơi thì còn vẽ cảnh cũ
      let shown = ride?.from ?? view;
      let bus: ReturnType<typeof rideAt> | null = null;
      if (ride) {
        // xe đỗ ngay trước nhà chờ, nhưng không lấn ra ngoài mép trái
        bus = rideAt(ride.t, Math.max(150, layoutOf(SCENES[ride.from.scene]).busStop.x + 24));
        if (bus.arrived) shown = view;
      }
      if (shown.scene !== scene) {
        scene = shown.scene;
        gait = null;
        props = sceneProps(layoutOf(SCENES[scene]));
      }
      gait = shown.player && stepGait(gait, shown, dt);
      const art = sceneArt(shown.scene, px);
      const driving = bus && !bus.arrived ? bus : null;
      const { sprites, labels } = drawList(shown, props);
      ctx.setTransform(px, 0, 0, px, 0, 0);
      art.drawGround(ctx, time);
      let tip: Point | null = null;
      for (const s of sprites) {
        if (s.kind === 'prop') art.drawProp(ctx, s.id);
        else {
          const at = { x: s.x * 2, y: s.y * 2, scale: scaleAt(s.y) };
          // người bán đồ câu quay mặt về phía hồ; mỗi người chớp mắt lệch nhịp nhau
          if (s.kind === 'npc') drawCharacter(ctx, s.id, at, { walked: 0, stride: 0, turn: s.id === 'rod_shop' ? -1 : 1, time: time + s.x });
          else if (!driving?.boarded) tip = drawCharacter(ctx, shown.player!, at, { ...gait!, ...(driving && { stride: 0 }), rod: !!shown.float, time });
        }
      }
      if (driving) drawBus(ctx, driving.busX, 470, driving.busX);
      art.drawSky(ctx, skyAt(hour), time);
      // đứng ngoài chỗ câu thì mặt nước cạnh chỗ gần nhất gợn sóng, kể cả ban đêm
      const why = !ride && view.phase === 'free' ? view.can({ type: 'cast' }) : null;
      if (why && !why.ok && why.reason === 'not_at_spot') {
        const scene = SCENES[shown.scene];
        if (scene.lake) drawRipples(ctx, nearSpot(scene, shown.player!).water, time);
      }
      // dây, phao, tên và mũi tên vẽ sau lớp trời nên ban đêm vẫn rõ
      if (shown.float && tip) drawFloat(ctx, tip, shown.float, time, shown.phase === 'bite' || shown.phase === 'qte');
      const boxes = labels
        .filter((l) => !(driving && (l.kind === 'target' || (l.kind === 'player' && driving.boarded))))
        .map((l) =>
          l.kind === 'target'
            ? drawArrow(ctx, l.text, l.x * 2, l.y * 2, time)
            : drawName(ctx, l.text, l.x * 2, l.y * 2 - 128 * scaleAt(l.y), l.kind === 'player' ? '#ffe34d' : undefined),
        );
      if (shown.phase === 'bite') {
        const { x, y, facing } = shown.player!;
        const s = scaleAt(y);
        // cạnh đầu, phía sau lưng, không đè lên tên và cần
        drawBite(ctx, { x: x * 2 + (facing === 'left' ? 38 : -38) * s, y: y * 2 - 92 * s }, time);
      }
      if (bus?.fade) {
        ctx.fillStyle = `rgba(20, 28, 58, ${bus.fade})`;
        ctx.fillRect(0, 0, SCENE_WIDTH * 2, SCENE_HEIGHT * 2);
      }
      return boxes;
    },
  };
}
