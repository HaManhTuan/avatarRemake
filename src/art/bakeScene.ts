import type { PropId } from '../core/data/scenes.ts';
import type { SceneId } from '../core/save.ts';
import { blank, type Pixels, stamp } from './pixelArt.ts';
import { drawEcoLake } from './scenes/ecoLake.ts';
import { drawFlat } from './scenes/flat.ts';

/** Nền và các vật che được nhân vật; mỗi vật là một lớp cỡ cả cảnh. */
export interface SceneArt {
  background: Pixels;
  props: Partial<Record<PropId, Pixels>>;
}

/** Hồ Sinh Thái giữ hình đã duyệt; ba cảnh có sơ đồ mới dùng hình tạm tới T16. */
export const bakeScene = (id: SceneId): SceneArt => (id === 'lake_eco' ? drawEcoLake() : drawFlat(id));

/** Gộp mọi lớp thành một hình, cho trang mẫu và test. */
export function flatten({ background, props }: SceneArt): Pixels {
  const all = blank(background.width, background.height);
  for (const layer of [background, ...Object.values(props)]) stamp(all, layer, 0, 0);
  return all;
}
