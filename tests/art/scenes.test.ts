import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { bakeScene, flatten } from '../../src/art/bakeScene.ts';
import { SCENES } from '../../src/core/data/scenes.ts';

test('TC-T5.12: cảnh Hồ Sinh Thái ghép từ các lớp giống hệt hình đã duyệt', () => {
  const hash = createHash('sha256').update(flatten(bakeScene('lake_eco')).data).digest('hex');
  expect(hash).toBe('cccf259fa3128dc1d0f0ecfa017c6827e8c3a9ffcdcce7b4fa2ba17be50ecee4');
});

test('TC-T5.12: sơ đồ khớp hình đã duyệt; ecoLake.ts đọc tọa độ từ scenes.ts', () => {
  const { npcs, lake } = SCENES.lake_eco;
  expect(npcs.map(({ id, x, y }) => [id, x, y])).toEqual([['rod_shop', 424, 116], ['food_shop', 224, 232], ['fish_shop', 340, 232]]);
  expect(lake!.pond).toEqual({ x0: 98, x1: 382, y0: 84, y1: 196, r: 26 });
  expect(lake!.bridge).toEqual({ x0: 84, x1: 396, y0: 131, y1: 152 });
  const source = readFileSync('src/art/scenes/ecoLake.ts', 'utf8');
  expect(source).toContain("from '../../core/data/scenes.ts'");
  expect(source).not.toMatch(/export const ECO_|(pond|hut|cart|stall) = \{ *x0?: *\d|\[84, 312|\[24, 132\]/);
});

test('mọi cảnh có nền kín; hồ có lớp riêng cho từng vật che được nhân vật', () => {
  for (const [id, scene] of Object.entries(SCENES)) {
    const art = bakeScene(id as keyof typeof SCENES);
    expect(art.background.data.every((v, i) => i % 4 !== 3 || v === 255), id).toBe(true);
    expect(Object.keys(art.props)).toEqual(scene.props.map((p) => p.id));
    for (const p of scene.props) {
      const { data, width } = art.props[p.id]!;
      const rows = data.reduce((max, v, i) => (i % 4 === 3 && v ? Math.floor(i / 4 / width) : max), 0);
      expect(Math.abs(rows - p.y), `chân của ${p.id}`).toBeLessThanOrEqual(2);
    }
  }
});
