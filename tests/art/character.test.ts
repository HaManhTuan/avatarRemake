import { expect, test, vi } from 'vitest';
import { drawCharacter, legsAt } from '../../src/art/character.ts';
import { styleOf } from '../../src/art/looks.ts';
import { outfitsOf } from '../../src/core/save.ts';
import { scaleAt, stepGait } from '../../src/render/motion.ts';
import { startGame } from '../support/game.ts';

/** Đi bộ 200 đơn vị ở phố, ghi lại chân ở từng khung hình, theo tọa độ khung 960x480. */
function stroll() {
  const { game, wait } = startGame({ scene: 'village' });
  game.dispatch({ type: 'walkTo', to: { x: 40, y: 192 } });
  let gait = stepGait(null, game.view(), 0);
  const frames = [];
  for (let i = 0; i < 400; i++) {
    wait(1000 / 60);
    const view = game.view();
    gait = stepGait(gait, view, 1 / 60);
    const legs = legsAt(gait.walked, gait.stride);
    const scale = scaleAt(view.player!.y);
    const ground = (f: { x: number }) => view.player!.x * 2 + gait.turn * scale * f.x;
    frames.push({ view, gait, legs, near: ground(legs.near), far: ground(legs.far) });
  }
  return frames;
}

test('TC-T16.3: hai chân thay nhau bước, chân chạm đất không trượt, tới nơi thì đứng', () => {
  const frames = stroll();
  const cruise = frames.filter((f) => f.view.phase === 'walking' && f.gait.stride === 1 && f.gait.turn === -1);
  expect(cruise.length).toBeGreaterThan(60);
  // chân nào đang nhấc: phải đổi qua lại nhiều lần
  const lifted = cruise.map((f) => (f.legs.near.y < -0.5 ? 'near' : f.legs.far.y < -0.5 ? 'far' : null)).filter(Boolean);
  expect(lifted.filter((leg, i) => i && leg !== lifted[i - 1]).length).toBeGreaterThanOrEqual(6);
  let grounded = 0;
  for (let i = 1; i < cruise.length; i++)
    for (const leg of ['near', 'far'] as const) {
      const [a, b] = [cruise[i - 1]!, cruise[i]!];
      // bỏ khung chân vừa chạm hoặc vừa rời đất
      if (a.legs[leg].y !== 0 || b.legs[leg].y !== 0 || b.legs[leg].x > a.legs[leg].x) continue;
      grounded++;
      expect(Math.abs(b[leg] - a[leg])).toBeLessThan(0.01);
    }
  expect(grounded).toBeGreaterThan(40);
  const last = frames.at(-1)!;
  expect(last.view.phase).toBe('free');
  expect(last.gait.stride).toBe(0);
  expect(Math.abs(last.legs.near.y)).toBe(0);
  expect(Math.abs(last.legs.far.y)).toBe(0);
});

const LOOKS = (['male', 'female'] as const).flatMap((gender) => outfitsOf(gender).map((outfitId) => ({ gender, outfitId })));

test('TC-T15.4: 6 bộ đồ khác nhau cả kiểu may lẫn màu; cùng giới tính thì vẫn là một người', () => {
  const styles = LOOKS.map(styleOf);
  for (const key of ['cut', 'top', 'shoe'] as const) expect(new Set(styles.map((s) => s[key])).size, key).toBeGreaterThanOrEqual(key === 'cut' ? 6 : 4);
  for (const g of [styles.slice(0, 3), styles.slice(3)]) for (const key of ['girl', 'skin', 'hair', 'iris'] as const) expect(new Set(g.map((s) => s[key])).size, key).toBe(1);
});

/** Ghi lại mọi nét viền và lệnh co giãn khi vẽ một nhân vật. */
function record(look: (typeof LOOKS)[number], turn: number, walked: number, stride: number) {
  const strokes: { color: unknown; ops: string[] }[] = [];
  const scales: number[] = [];
  let ops: string[] = [];
  const state: Record<string, unknown> = {
    scale: (x: number) => scales.push(x),
    beginPath: () => (ops = []),
    stroke: () => strokes.push({ color: state.strokeStyle, ops }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  for (const op of ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo']) state[op] = () => ops.push(op);
  const g = new Proxy(state, { get: (t, k: string) => (k in t ? t[k] : () => {}) });
  vi.stubGlobal('Path2D', class {});
  drawCharacter(g as unknown as CanvasRenderingContext2D, look, { x: 0, y: 0, scale: 1 }, { walked, stride, turn, time: 1 });
  vi.unstubAllGlobals();
  return { strokes, scales };
}
const TURNS = [1, 0.75, 0.45, 0.2, 0, -0.2, -0.45, -0.75, -1];

test('chân luôn là đoạn thẳng, ở mọi dáng và mọi hướng', () => {
  for (const look of LOOKS) {
    const s = styleOf(look);
    for (const turn of TURNS)
      for (const [walked, stride] of [[0, 0], [10, 1], [30, 1], [55, 1]] as const) {
        const legs = record(look, turn, walked, stride).strokes.filter((p) => p.color === s.leg || p.color === s.legFar);
        expect(legs.map((p) => p.ops.join())).toEqual(['moveTo,lineTo', 'moveTo,lineTo']);
      }
  }
});

test('xoay người không ép bẹp hình: chỉ lật trái phải, không co ngang', () => {
  for (const look of LOOKS)
    for (const turn of TURNS) for (const x of record(look, turn, 0, 0).scales) expect(Math.abs(x)).toBe(1);
});
