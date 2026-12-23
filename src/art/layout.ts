// Chỗ đặt các vật trong hình, suy ra từ sơ đồ core. Đơn vị là điểm ảnh khung 960x480.
import type { Rect, Scene } from '../core/data/scenes.ts';
import type { Point } from '../core/types.ts';

/** Hoa trên mặt nước; (x, y) là gốc, ngang mặt nước. */
export interface Flower extends Point {
  kind: 'lily' | 'lotus';
}
/** Ô mà một bông hoa kèm lá chiếm. */
export const flowerBox = ({ x, y, kind }: Flower): Rect => ({ x0: x - 16, x1: x + 16, y0: y - (kind === 'lotus' ? 24 : 12), y1: y + 6 });

export interface Layout {
  /** Chân bến xe, `s` là cỡ vẽ. */
  busStop: Point & { s: number };
  /** Ô biển tên bến trên mái; tên và mũi tên không được che. */
  busSign: Rect;
  /** Phố: độ dời của Tiệm Câu so với bản vẽ gốc đặt ở (636, 100). */
  shop?: Point;
  board?: Point;
  /** Phố: lối đá nhô ra hồ, là vùng đi `front`. */
  pier?: Rect;
  cart?: Point;
  stall?: Point;
  /** Quầy đồ câu cạnh Lão Ngư, `x` là mép trái. */
  hut?: Point;
  tree?: Point;
  bench?: Point & { w: number };
  /** Chân đèn đường, chỉ để trang trí; phố có thêm một đèn đối xứng bên phải. */
  lamp: Point;
  /** Mặt nước nhìn thấy. */
  water?: Rect;
  /** Đặt ở chỗ phao và gợn sóng không tới (AC-FR5.10). */
  flowers?: Flower[];
  bridge?: Rect;
  cape?: Rect;
  /** Hai lối lát đá dọc hai bên ao có cầu. */
  walkways?: Rect[];
}

/** Chỗ hoa tính từ góc trên trái của mặt nước. */
type Row = [dx: number, dy: number, kind: Flower['kind']];
const ECO: Row[] = [[176, 44, 'lotus'], [222, 70, 'lily'], [366, 38, 'lily'], [394, 68, 'lotus']];
const CAPE: Row[] = [[34, 82, 'lily'], [204, 166, 'lotus'], [228, 196, 'lily'], [762, 118, 'lotus'], [812, 146, 'lily'], [908, 100, 'lily']];
const ROUND: Row[] = [[154, 108, 'lily'], [190, 112, 'lotus'], [338, 112, 'lotus'], [372, 104, 'lily']];

const double = ({ x0, y0, x1, y1 }: Rect): Rect => ({ x0: x0 * 2, y0: y0 * 2, x1: x1 * 2, y1: y1 * 2 });
const middle = ({ x0, x1 }: Rect) => x0 + x1;

export function layoutOf({ walk, targets, lake }: Scene): Layout {
  const bus = targets.bus_stop!;
  const regions = walk.kind === 'rects' ? walk.regions : {};
  // chân bến xe cao hơn chỗ đứng một chút, để người chờ xe đứng trước nhà chờ
  const s = lake ? 0.5 : 0.98;
  const busStop = { x: middle(bus.hits[0]!), y: bus.stand.y * 2 - (lake ? 4 : 20), s };
  const busSign = { x0: busStop.x - 62 * s, x1: busStop.x + 62 * s, y0: busStop.y - 156 * s, y1: busStop.y - 131 * s };
  if (!lake) {
    const [shop] = targets.rod_shop!.hits;
    const [board] = targets.quest_board!.hits;
    return { busStop, busSign, lamp: { x: 40, y: 426 }, shop: { x: shop!.x0 * 2, y: shop!.y0 * 2 }, board: { x: middle(board!), y: board!.y1 * 2 }, pier: double(regions.front!) };
  }
  const [, food] = targets.food_shop!.hits;
  const [, fish] = targets.fish_shop!.hits;
  const [, rod] = targets.rod_shop!.hits;
  const [tree, bench] = targets.tree!.hits;
  return {
    busStop,
    busSign,
    // mỗi hồ đặt đèn một chỗ cho khỏi che quầy
    lamp: regions.cape ? { x: 936, y: 470 } : lake.bridge ? { x: 200, y: 180 } : { x: 196, y: 440 },
    cart: { x: food!.x0 * 2 + 12, y: food!.y1 * 2 - 2 },
    stall: { x: fish!.x0 * 2 + 4, y: fish!.y1 * 2 - 2 },
    hut: { x: middle(rod!) - 36, y: rod!.y1 * 2 - 4 },
    tree: { x: middle(tree!), y: tree!.y1 * 2 - 2 },
    ...(bench && { bench: { x: bench.x0 * 2, y: bench.y1 * 2, w: (bench.x1 - bench.x0) * 2 } }),
    flowers: (regions.cape ? CAPE : lake.bridge ? ECO : ROUND).map(([dx, dy, kind]) => ({ x: lake.pond.x0 * 2 + dx, y: lake.pond.y0 * 2 + dy, kind })),
    water: double(lake.pond),
    ...(lake.bridge && { bridge: double(lake.bridge) }),
    ...(regions.cape && { cape: double(regions.cape) }),
    ...(regions.left && regions.right && { walkways: [double(regions.left), double(regions.right)] }),
  };
}

export type StandingId = 'busStop' | 'board' | 'cart' | 'stall' | 'lamp';
export interface PropSpot {
  id: StandingId;
  /** Chân, theo hệ 480x240, để xếp trước sau với người. */
  y: number;
}
/** Các vật đứng có thể che người hoặc bị người che, mỗi vật một lớp riêng. */
export function sceneProps(l: Layout): PropSpot[] {
  const at: [StandingId, Point | undefined][] = [['busStop', l.busStop], ['board', l.board], ['cart', l.cart], ['stall', l.stall], ['lamp', l.lamp]];
  return at.flatMap(([id, p]) => (p ? [{ id, y: p.y / 2 }] : []));
}
