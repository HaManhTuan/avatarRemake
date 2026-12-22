import { bakeCharacter, type CharacterSheet, type Look } from '../art/bakeCharacter.ts';
import { drawFrame, drawName, toCanvas } from '../art/canvas.ts';
import { hasPiece } from '../art/pieces.ts';
import { bakeScene } from '../art/bakeScene.ts';
import type { PropId } from '../core/data/scenes.ts';
import { SCENE_HEIGHT as H, SCENE_WIDTH as W } from '../core/index.ts';
import type { Profile, SceneId } from '../core/save.ts';
import type { GameView, NpcId } from '../core/types.ts';
import { drawList } from './drawList.ts';
import { gait } from './gait.ts';

const sheets = new Map<string, CharacterSheet>();

/** Bộ 2 và 3 chưa có hình (T15) nên tạm dùng hình bộ 1. */
function sheetOf({ gender, outfitId }: Pick<Profile, 'gender' | 'outfitId'>): CharacterSheet {
  let sheet = sheets.get(outfitId);
  if (!sheet) {
    const look: Look = { gender, outfit: hasPiece(`${outfitId}/body/stand`) ? Number(outfitId.slice(gender.length)) : 1 };
    sheets.set(outfitId, (sheet = bakeCharacter(look)));
  }
  return sheet;
}

/** Vẽ một nhân vật đứng giữa khung xem trước, phóng theo số nguyên cho nét. */
export function drawLook(canvas: HTMLCanvasElement, look: Pick<Profile, 'gender' | 'outfitId'>): void {
  const scale = Math.floor(Math.min(canvas.width / 32, canvas.height / 48));
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  ctx.scale(scale, scale);
  drawFrame(ctx, sheetOf(look).frame('stand', 'normal'), canvas.width / scale / 2, canvas.height / scale - 2);
}

const NPC_LOOKS: Record<NpcId, Look> = {
  rod_shop: { gender: 'male', outfit: 'LaoNgu' },
  food_shop: { gender: 'female', outfit: 'HangRong' },
  fish_shop: { gender: 'male', outfit: 'ThuongLai' },
};

export function createRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.scale(canvas.width / W, canvas.height / H);
  const scenes = new Map<SceneId, { background: HTMLCanvasElement; props: Map<PropId, HTMLCanvasElement> }>();
  const npcs = new Map(Object.entries(NPC_LOOKS).map(([id, look]) => [id as NpcId, bakeCharacter(look).frame('stand', 'normal')]));

  function sceneOf(id: SceneId) {
    let scene = scenes.get(id);
    if (!scene) {
      const art = bakeScene(id);
      scene = { background: toCanvas(art.background), props: new Map(Object.entries(art.props).map(([k, p]) => [k as PropId, toCanvas(p)])) };
      scenes.set(id, scene);
    }
    return scene;
  }

  let walkingSince: number | null = null;
  function shadow(x: number, y: number): void {
    ctx.fillStyle = 'rgba(40, 25, 15, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y - 1, 11, 3, 0, 0, 7);
    ctx.fill();
  }

  return {
    draw(view: GameView, now: number): void {
      walkingSince = view.phase === 'walking' ? (walkingSince ?? now) : null;
      const pose = walkingSince === null ? 'stand' : gait(now - walkingSince);
      const { background, props } = sceneOf(view.scene);
      const { sprites, labels } = drawList(view);
      ctx.drawImage(background, 0, 0);
      for (const s of sprites) {
        if (s.kind === 'prop') ctx.drawImage(props.get(s.id)!, 0, 0);
        else if (s.kind === 'npc') (shadow(s.x, s.y), drawFrame(ctx, npcs.get(s.id)!, s.x, s.y));
        else (shadow(s.x, s.y), drawFrame(ctx, sheetOf(view.player!).frame(pose, 'normal'), s.x, s.y, s.facing === 'left'));
      }
      for (const l of labels) drawName(ctx, l.text, l.x, l.y, l.player ? undefined : '#ffffff');
    },
  };
}
