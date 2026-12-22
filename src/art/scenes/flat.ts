/** Hình tạm tới T16: tô màu các vùng của sơ đồ, đọc thẳng từ `scenes.ts`. */
import { type Ellipse, type Rect, SCENES } from '../../core/data/scenes.ts';
import type { SceneId } from '../../core/save.ts';
import type { SceneArt } from '../bakeScene.ts';
import { blank } from '../pixelArt.ts';
import { brushes, H, W } from './kit.ts';

const GRASS = '#6fbf52';
const WATER = '#48b1d6';
const PATH = '#e6c07c';
/** Màu của vật thể chưa có hình; vật có người bán đứng thì vẽ như một cái sạp. */
const THING = { bus_stop: '#3a6fc4', tree: '#2c7434', quest_board: '#a86c3b', rod_shop: '#c9553a', food_shop: '#d39a5c', fish_shop: '#8b939e' } as const;

export function drawFlat(id: SceneId): SceneArt {
  const p = blank(W, H);
  const { rect, disc } = brushes(p);
  const fill = (r: Rect, color: string) => rect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0, color);
  const oval = (e: Ellipse, color: string) => disc(e.x, e.y, e.rx, e.ry, color);
  const { walk, lake, targets } = SCENES[id];

  rect(0, 0, W, H, GRASS);
  rect(0, 0, W, 40, '#9adcf9');
  if (walk.kind === 'ring') {
    fill(walk.area, PATH);
    oval(walk.shore, '#a9b6ab');
    oval({ x: walk.shore.x, y: walk.shore.y, rx: walk.shore.rx - 15, ry: walk.shore.ry - 10 }, WATER);
  } else {
    if (lake) fill(lake.pond, WATER);
    // nới ra vài điểm để bàn chân đứng sát mép vẫn ở trên đất
    for (const r of Object.values(walk.regions)) fill({ x0: r.x0 - 3, y0: r.y0 - 3, x1: r.x1 + 3, y1: r.y1 + 3 }, PATH);
  }
  for (const [name, color] of Object.entries(THING)) {
    const target = targets[name as keyof typeof THING];
    if (!target) continue;
    // cửa hàng có người đứng: vùng đầu là người, vùng cuối là sạp; vật khác vẽ đủ mọi vùng
    for (const hit of name.endsWith('_shop') ? target.hits.slice(-1) : target.hits) {
      fill(hit, '#4a2a20');
      fill({ x0: hit.x0 + 2, y0: hit.y0 + 2, x1: hit.x1 - 2, y1: hit.y1 - 2 }, color);
    }
  }
  return { background: p, props: {} };
}
