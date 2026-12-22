import { type PropId, SCENES } from '../core/data/scenes.ts';
import type { Facing, GameView, NpcId } from '../core/types.ts';

export type Sprite = { x: number; y: number } & (
  | { kind: 'prop'; id: PropId }
  | { kind: 'npc'; id: NpcId }
  | { kind: 'player'; facing: Facing }
);
export interface Label {
  text: string;
  x: number;
  y: number;
  player: boolean;
}

/** Những gì vẽ trên nền: hình xếp theo y của chân, tên luôn nằm trên cùng. */
export function drawList({ scene: id, player }: GameView): { sprites: Sprite[]; labels: Label[] } {
  const { npcs, props, targets } = SCENES[id];
  const sprites: Sprite[] = [
    ...props.map((p) => ({ kind: 'prop' as const, ...p })),
    ...npcs.map(({ id, x, y }) => ({ kind: 'npc' as const, id, x, y })),
  ];
  const labels: Label[] = [
    ...Object.values(targets).flatMap(({ label }) => (label ? [{ ...label, player: false }] : [])),
    ...npcs.map(({ name, x, y }) => ({ text: name, x, y, player: false })),
  ];
  if (player) {
    const { x, y, facing, name } = player;
    sprites.push({ kind: 'player', x, y, facing });
    labels.push({ text: name, x, y, player: true });
  }
  return { sprites: sprites.sort((a, b) => a.y - b.y), labels };
}
