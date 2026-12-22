import type { PropId } from '../core/data/scenes.ts';
import type { SceneId } from '../core/save.ts';
import { blank, parseColor, type Pixels, stamp } from './pixelArt.ts';
import { drawEcoLake } from './scenes/ecoLake.ts';
import { drawVillage } from './scenes/village.ts';

/** Nền và các vật che được nhân vật; mỗi vật là một lớp cỡ cả cảnh. */
export interface SceneArt {
  background: Pixels;
  props: Partial<Record<PropId, Pixels>>;
}

/** Hồ Hoàng Hôn và Hồ Nguyệt Quang tạm nhuộm màu Hồ Sinh Thái, tới khi T16 vẽ xong. */
const TINT: Partial<Record<SceneId, string>> = { lake_deep: '#ffb27a', lake_moon: '#6f7fc4' };

function tint(p: Pixels, hex: string): Pixels {
  const color = parseColor(hex);
  return { ...p, data: p.data.map((v, i) => (i % 4 === 3 ? v : (v * color[i % 4]!) / 255)) };
}

export function bakeScene(id: SceneId): SceneArt {
  if (id === 'village') return drawVillage();
  const art = drawEcoLake();
  const color = TINT[id];
  if (!color) return art;
  return { background: tint(art.background, color), props: Object.fromEntries(Object.entries(art.props).map(([k, p]) => [k, tint(p, color)])) };
}

/** Gộp mọi lớp thành một hình, cho trang mẫu và test. */
export function flatten({ background, props }: SceneArt): Pixels {
  const all = blank(background.width, background.height);
  for (const layer of [background, ...Object.values(props)]) stamp(all, layer, 0, 0);
  return all;
}
