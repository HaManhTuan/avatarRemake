import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { layoutOf } from '../../src/art/layout.ts';
import { lakeSign } from '../../src/art/scenes/kit.ts';
import { LAKES } from '../../src/core/data/lakes.ts';
import { type Rect, type Scene, sceneName, SCENES } from '../../src/core/data/scenes.ts';

/** Dời mọi tọa độ trong sơ đồ đi (10, 10) đơn vị core. */
function shifted(scene: Scene): Scene {
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(walk);
    if (typeof v !== 'object' || v === null) return v;
    const moved = new Set(['x', 'y', 'x0', 'y0', 'x1', 'y1']);
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, moved.has(k) && typeof x === 'number' ? x + 10 : walk(x)]));
  };
  return walk(scene) as Scene;
}

/** Chỗ đặt của từng vật trong hình, chỉ lấy điểm gốc (không lấy kích thước). */
const anchors = (scene: Scene) => {
  const l = layoutOf(scene);
  const out: Record<string, { x: number; y: number }> = {};
  for (const [name, v] of Object.entries(l)) {
    // đèn đường chỉ trang trí, không gắn với sơ đồ
    if (!v || name === 'lamp') continue;
    const first = Array.isArray(v) ? v[0]! : v;
    out[name] = 'x0' in first ? { x: (first as Rect).x0, y: (first as Rect).y0 } : (first as { x: number; y: number });
  }
  return out;
};

test.each(Object.keys(SCENES))('TC-T16.1: %s — vị trí vẽ đi theo sơ đồ scenes.ts', (id) => {
  const scene = SCENES[id as keyof typeof SCENES];
  const [a, b] = [anchors(scene), anchors(shifted(scene))];
  expect(Object.keys(a).length).toBeGreaterThan(2);
  for (const [name, p] of Object.entries(a)) expect({ name, dx: b[name]!.x - p.x, dy: b[name]!.y - p.y }).toEqual({ name, dx: 20, dy: 20 });
});

test('TC-T16.1: đủ các vật ticket nêu tên, bến xe nằm đúng vùng bấm', () => {
  expect(Object.keys(layoutOf(SCENES.village))).toEqual(expect.arrayContaining(['busStop', 'busSign', 'shop', 'board', 'pier']));
  for (const id of ['lake_eco', 'lake_deep', 'lake_moon'] as const)
    expect(Object.keys(layoutOf(SCENES[id]))).toEqual(expect.arrayContaining(['busStop', 'busSign', 'cart', 'stall', 'hut', 'tree', 'water']));
  expect(layoutOf(SCENES.lake_eco).bridge).toBeDefined();
  expect(layoutOf(SCENES.lake_deep).cape).toBeDefined();
  const [hit] = SCENES.village.targets.bus_stop!.hits;
  expect(layoutOf(SCENES.village).busStop.x).toBe(hit!.x0 + hit!.x1);
});

test('TC-T16.1: file vẽ cảnh không tự ghi lại tọa độ của NPC và các vật', () => {
  const source = ['src/art/bakeScene.ts', 'src/art/scenes/kit.ts'].map((f) => readFileSync(f, 'utf8')).join('\n');
  expect(source).toContain('layoutOf(SCENES[id])');
  for (const scene of Object.values(SCENES)) {
    const points = [
      ...scene.npcs.flatMap(({ x, y }) => [{ x, y }, { x: x * 2, y: y * 2 }]),
      ...Object.entries(anchors(scene)).flatMap(([name, p]) => (name === 'lamp' ? [] : [p])),
    ];
    // hồ Mũi Đá trải hết bề ngang nên mép trái 0 không tính là tọa độ riêng
    for (const { x, y } of points) if (x) expect(source).not.toMatch(new RegExp(`(?<![\\w.])${x},\\s*${y}(?![\\w.])`));
  }
});

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(`${dir}/${f.name}`) : [`${dir}/${f.name}`]));

test('TC-T16.8: bản build không còn hình pixel', () => {
  const sources = [...files('src').filter((f) => !f.startsWith('src/proto/')), ...files('public'), 'index.html', 'preview.html'];
  for (const f of sources) expect(readFileSync(f, 'utf8'), f).not.toMatch(/pixelated|pixelArt|fromRows|putImageData|imageSmoothingEnabled/);
});

test.each(LAKES)('TC-T27.11 (AC-FR34.1): biển ở $id ghi đúng tên trong bảng hồ, không có số', ({ id, name }) => {
  const written: string[] = [];
  const g = new Proxy({}, { get: (_, key) => (key === 'fillText' ? (t: string) => written.push(t) : key === 'measureText' ? () => ({ width: 60 }) : key.toString().startsWith('create') ? () => ({ addColorStop() {} }) : () => {}), set: () => true }) as CanvasRenderingContext2D;
  lakeSign(g, 0, 0, sceneName(id));
  expect(written.reverse().join(' ')).toBe(name.toUpperCase());
  expect(written.join('')).not.toMatch(/\d/);
});
