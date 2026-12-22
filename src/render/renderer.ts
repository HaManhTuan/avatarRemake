import { drawName, drawPerson, sceneLayers } from '../art/index.ts';
import { SCENE_HEIGHT as H, SCENE_WIDTH as W } from '../core/index.ts';
import type { GameView } from '../core/types.ts';
import { drawList } from './drawList.ts';
import { gait } from './gait.ts';

export function createRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.scale(canvas.width / W, canvas.height / H);
  let walkingSince: number | null = null;

  return {
    draw(view: GameView, now: number): void {
      walkingSince = view.phase === 'walking' ? (walkingSince ?? now) : null;
      const pose = walkingSince === null ? 'stand' : gait(now - walkingSince);
      const { background, props } = sceneLayers(view.scene);
      const { sprites, labels } = drawList(view);
      ctx.drawImage(background, 0, 0);
      for (const s of sprites) {
        if (s.kind === 'prop') ctx.drawImage(props.get(s.id)!, 0, 0);
        else if (s.kind === 'npc') drawPerson(ctx, s.id, 'stand', s.x, s.y);
        else drawPerson(ctx, view.player!, pose, s.x, s.y, s.facing === 'left');
      }
      for (const l of labels) drawName(ctx, l.text, l.x, l.y, l.player ? undefined : '#ffffff');
    },
  };
}
