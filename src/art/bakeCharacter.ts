import { type Face, type Gender, hasPiece, isWalk, piece, type Pose, POSES, SAMPLE_FACES, SAMPLE_POSES } from './pieces.ts';
import { blank, type Pixels, stamp } from './pixelArt.ts';

export interface Look {
  gender: Gender;
  outfit: number | 'LaoNgu' | 'HangRong' | 'ThuongLai';
}

/** Điểm neo nằm giữa hai bàn chân. */
export const FRAME = { width: 32, height: 48, anchorX: 16, anchorY: 46 } as const;

export type Layer = 'hairBack' | 'outfit' | 'head' | 'face' | 'hairFront' | 'arms';
export interface PlacedPiece {
  layer: Layer;
  id: string;
  x: number;
  y: number;
}

/** Các mảnh của một hình, từ sau ra trước. Đầu, mặt và tóc cùng dời theo dáng. */
export function layersOf(look: Look, pose: Pose, face: Face): PlacedPiece[] {
  const outfit = `${look.gender}${look.outfit}`;
  const { head, body, armLeft, armRight } = POSES[pose];
  const layers: PlacedPiece[] = [
    { layer: 'hairBack', id: `${outfit}/hairBack`, x: head.x - 5, y: head.y + 6 },
    { layer: 'outfit', id: `${outfit}/body/${pose}`, x: body.x, y: body.y },
    { layer: 'head', id: 'head', x: head.x, y: head.y },
    { layer: 'face', id: `face/${look.gender}/${face}${isWalk(pose) ? '/turned' : ''}`, x: head.x + 1, y: head.y + 8 },
    { layer: 'hairFront', id: `${outfit}/hairFront`, x: head.x - 2, y: head.y - 5 },
    { layer: 'arms', id: `${outfit}/armLeft/${pose}`, x: armLeft.x, y: armLeft.y },
    { layer: 'arms', id: `${outfit}/armRight/${pose}`, x: armRight.x, y: armRight.y },
  ];
  return layers.filter((l) => l.layer !== 'hairBack' || hasPiece(l.id));
}

export interface CharacterSheet {
  frame(pose: Pose, face: Face): Pixels;
}

/** Ghép sẵn mọi cặp dáng và mặt, để mỗi khung hình chỉ phải chép một ảnh. */
export function bakeCharacter(look: Look): CharacterSheet {
  const frames = new Map<string, Pixels>();
  for (const pose of SAMPLE_POSES)
    for (const face of SAMPLE_FACES) {
      const p = blank(FRAME.width, FRAME.height);
      for (const l of layersOf(look, pose, face)) stamp(p, piece(l.id), l.x, l.y);
      frames.set(`${pose}/${face}`, p);
    }
  return { frame: (pose, face) => frames.get(`${pose}/${face}`)! };
}
