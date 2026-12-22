import { beforeAll, expect, test } from 'vitest';
import { bakeCharacter, FRAME, layersOf, type Look } from '../../src/art/bakeCharacter.ts';
import { loadArt, piece, SAMPLE_FACES, SAMPLE_POSES } from '../../src/art/pieces.ts';

const LOOKS: Look[] = [
  { gender: 'male', outfit: 1 },
  { gender: 'female', outfit: 1 },
];

beforeAll(loadArt);

test('TC-T2.1: mọi mảnh có hình và nằm trong khung 32x48', () => {
  expect(FRAME).toEqual({ width: 32, height: 48, anchorX: 16, anchorY: 46 });
  for (const look of LOOKS)
    for (const pose of SAMPLE_POSES)
      for (const face of SAMPLE_FACES)
        for (const { id, x, y } of layersOf(look, pose, face)) {
          const p = piece(id);
          expect(p.data.some((v, i) => i % 4 === 3 && v === 255), `${id} trống`).toBe(true);
          expect(x >= 0 && y >= 0 && x + p.width <= 32 && y + p.height <= 48, `${id} ở ${pose} ra ngoài khung`).toBe(true);
        }
});

test('TC-T2.1: thứ tự lớp từ sau ra trước', () => {
  for (const look of LOOKS) {
    const kinds: string[] = layersOf(look, 'stand', 'normal').map((l) => l.layer);
    const order = ['hairBack', 'outfit', 'head', 'face', 'hairFront', 'arms'];
    expect([...new Set(kinds)]).toEqual(order.filter((k) => kinds.includes(k)));
    for (const must of ['outfit', 'head', 'face', 'hairFront', 'arms']) expect(kinds).toContain(must);
  }
});

test('TC-T2.2: đổi mặt chỉ đổi điểm ảnh trong mảnh mặt', () => {
  for (const look of LOOKS) {
    const sheet = bakeCharacter(look);
    const area = layersOf(look, 'stand', 'yawn').find((l) => l.layer === 'face')!;
    const p = piece(area.id);
    const [a, b] = [sheet.frame('stand', 'normal'), sheet.frame('stand', 'yawn')];
    let changed = 0;
    for (let i = 0; i < a.data.length; i += 4) {
      if ([0, 1, 2, 3].every((k) => a.data[i + k] === b.data[i + k])) continue;
      changed++;
      const [x, y] = [(i / 4) % 32, Math.floor(i / 4 / 32)];
      expect(x >= area.x && x < area.x + p.width && y >= area.y && y < area.y + p.height, `(${x},${y})`).toBe(true);
    }
    expect(changed).toBeGreaterThan(10);
  }
});

test('mọi cặp mặt khác nhau rõ, và Nam khác Nữ', () => {
  const [m, f] = LOOKS.map(bakeCharacter);
  const diff = (a: Uint8ClampedArray, b: Uint8ClampedArray) => a.reduce((n, v, i) => n + (i % 4 === 0 && v !== b[i] ? 1 : 0), 0);
  SAMPLE_FACES.forEach((x, i) =>
    SAMPLE_FACES.slice(i + 1).forEach((y) =>
      expect(diff(m!.frame('stand', x).data, m!.frame('stand', y).data), `${x}/${y}`).toBeGreaterThan(20),
    ),
  );
  expect(diff(m!.frame('stand', 'normal').data, f!.frame('stand', 'normal').data)).toBeGreaterThan(300);
});

test('đầu kể cả tóc chiếm khoảng một nửa chiều cao', () => {
  for (const look of LOOKS) {
    const { data } = bakeCharacter(look).frame('stand', 'normal');
    const filled = [...Array(48).keys()].filter((y) => data.subarray(y * 128, y * 128 + 128).some((v) => v));
    const chin = layersOf(look, 'stand', 'normal').find((l) => l.layer === 'head')!.y + piece('head').height;
    const ratio = (chin - filled[0]!) / (filled.at(-1)! + 1 - filled[0]!);
    expect(ratio).toBeGreaterThan(0.47);
    expect(ratio).toBeLessThan(0.55);
  }
});
