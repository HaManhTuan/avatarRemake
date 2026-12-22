/** Cửa duy nhất vào phần hình cho game. Cách ghép mảnh, nướng cảnh và cache đều nằm sau đây, nên T16 thay ruột mà không đụng renderer. */
import type { PropId } from '../core/data/scenes.ts';
import type { Profile, SceneId } from '../core/save.ts';
import type { NpcId } from '../core/types.ts';
import { bakeCharacter, type CharacterSheet, type Look } from './bakeCharacter.ts';
import { bakeScene } from './bakeScene.ts';
import { drawFrame, toCanvas } from './canvas.ts';
import { hasPiece, type Pose } from './pieces.ts';

export { drawName } from './canvas.ts';
export { loadArt, type Pose } from './pieces.ts';

export type Who = Pick<Profile, 'gender' | 'outfitId'> | NpcId;

const NPC_LOOKS: Record<NpcId, Look> = {
  rod_shop: { gender: 'male', outfit: 'LaoNgu' },
  food_shop: { gender: 'female', outfit: 'HangRong' },
  fish_shop: { gender: 'male', outfit: 'ThuongLai' },
};

/** Bộ 2 và 3 chưa có hình (T15) nên tạm dùng hình bộ 1. */
function lookOf(who: Who): Look {
  if (typeof who === 'string') return NPC_LOOKS[who];
  const { gender, outfitId } = who;
  return { gender, outfit: hasPiece(`${outfitId}/body/stand`) ? Number(outfitId.slice(gender.length)) : 1 };
}

const sheets = new Map<string, CharacterSheet>();
function sheetOf(who: Who): CharacterSheet {
  const key = typeof who === 'string' ? who : who.outfitId;
  let sheet = sheets.get(key);
  if (!sheet) sheets.set(key, (sheet = bakeCharacter(lookOf(who))));
  return sheet;
}

/** Vẽ người trong cảnh, có bóng, bàn chân đặt tại (x, y). Gọi sau `loadArt`. */
export function drawPerson(ctx: CanvasRenderingContext2D, who: Who, pose: Pose, x: number, y: number, faceLeft = false): void {
  ctx.fillStyle = 'rgba(40, 25, 15, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x, y - 1, 11, 3, 0, 0, 7);
  ctx.fill();
  drawFrame(ctx, sheetOf(who).frame(pose, 'normal'), x, y, faceLeft);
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

export interface SceneLayers {
  background: HTMLCanvasElement;
  /** Vật che được người; mỗi lớp cỡ cả cảnh. */
  props: ReadonlyMap<PropId, HTMLCanvasElement>;
}

const scenes = new Map<SceneId, SceneLayers>();
export function sceneLayers(id: SceneId): SceneLayers {
  let layers = scenes.get(id);
  if (!layers) {
    const art = bakeScene(id);
    layers = { background: toCanvas(art.background), props: new Map(Object.entries(art.props).map(([k, p]) => [k as PropId, toCanvas(p)])) };
    scenes.set(id, layers);
  }
  return layers;
}
