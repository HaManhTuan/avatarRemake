import type { PropSpot, StandingId } from '../art/layout.ts';
import { type Passerby, SCENES } from '../core/data/scenes.ts';
import type { GameView, NpcId } from '../core/types.ts';

export type Sprite = { x: number; y: number } & ({ kind: 'prop'; id: StandingId } | { kind: 'npc'; id: NpcId } | ({ kind: 'passerby' } & Pick<Passerby, 'id' | 'turn'>) | { kind: 'player' });
export interface Label {
  text: string;
  x: number;
  y: number;
  /** `target` là chỗ vào được, vẽ bằng mũi tên; `player` là tên trên đầu người chơi. */
  kind: 'target' | 'player';
}

/** Những gì vẽ trên nền: hình xếp theo y của chân, tên luôn nằm trên cùng. */
export function drawList({ scene: id, player }: GameView, props: PropSpot[]): { sprites: Sprite[]; labels: Label[] } {
  const { npcs, passersby = [], targets } = SCENES[id];
  const sprites: Sprite[] = [
    ...props.map((p) => ({ kind: 'prop' as const, x: 0, ...p })),
    ...npcs.map(({ id, x, y }) => ({ kind: 'npc' as const, id, x, y })),
    ...passersby.map((p) => ({ kind: 'passerby' as const, ...p })),
  ];
  const labels: Label[] = [
    ...Object.values(targets).flatMap(({ label }) => (label ? [{ ...label, kind: 'target' as const }] : [])),
  ];
  if (player) {
    const { x, y, name } = player;
    sprites.push({ kind: 'player', x, y });
    labels.push({ text: name, x, y, kind: 'player' });
  }
  return { sprites: sprites.sort((a, b) => a.y - b.y), labels };
}
