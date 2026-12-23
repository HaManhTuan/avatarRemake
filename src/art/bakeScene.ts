// Vẽ sẵn các lớp đứng yên của một cảnh; nước vẽ lại mỗi khung hình.
import { SCENES, sceneName, type Scene } from '../core/data/scenes.ts';
import type { SceneId } from '../core/save.ts';
import { box, type G, line, shape, vertical } from './brush.ts';
import { type Layout, layoutOf, type StandingId } from './layout.ts';
import * as k from './scenes/kit.ts';
import { cityLights, type Light, type Sky, skyPainter } from './scenes/light.ts';

const { W, H } = k;

interface Prop {
  /** Ô chứa hình: x, y, rộng, cao. */
  box: [number, number, number, number];
  draw: (g: G) => void;
}
interface Def {
  shore: number;
  water: (g: G, far: HTMLCanvasElement, time: number, px: number) => void;
  ground: (g: G) => void;
  props: Partial<Record<StandingId, Prop>>;
}

const busStop = ({ x, y, s }: Layout['busStop'], name: string): Prop => ({ box: [x - 125 * s, y - 158 * s, 250 * s, 168 * s], draw: (g) => k.busStop(g, x, y, s, name) });
// đỉnh bóng cao hơn thân 26, mỗi bên rộng 27
const lamp = ({ x, y }: { x: number; y: number }, h = 128): Prop => ({ box: [x - 30, y - h - 30, 60, h + 38], draw: (g) => k.lamp(g, x, y, h) });

function town(l: Layout): Def {
  const SHORE = 176;
  const pier = l.pier!;
  const shop = l.shop!;
  const board = l.board!;
  return {
    shore: SHORE,
    water(g, far, time, px) {
      k.reflect(g, far, SHORE, 310, time, px);
      k.ripples(g, 0, W, SHORE, 300, time, 60);
    },
    ground(g) {
      // bãi cỏ sát nước, có lối đá nhô ra hồ
      const { x0, x1, y0 } = pier;
      const top = y0 - 20;
      const edge = `M0 288 C60 280 130 292 220 284 C300 278 ${x0 - 62} 284 ${x0 - 46} 262 L${x0 - 40} ${top + 20} C${x0 - 38} ${top + 8} ${x0 - 26} ${top} ${x0 - 10} ${top} L${x1 + 12} ${top} C${x1 + 30} ${top} ${x1 + 40} ${top + 8} ${x1 + 42} ${top + 22} L${x1 + 48} 262 C${x1 + 58} 286 660 288 740 294 C830 298 900 286 960 292`;
      const land = `${edge} L960 346 L0 346 Z`;
      g.save();
      g.translate(0, 7);
      shape(g, land, '#3f9a86');
      g.restore();
      shape(g, land, vertical(g, top, 346, [[0, '#a8e65c'], [1, '#76c945']]));
      g.strokeStyle = 'rgba(232, 255, 190, 0.8)';
      g.lineWidth = 2.4;
      g.stroke(new Path2D(edge));
      k.tufts(g, 6, 300, x0 - 12, 334, 34, 11);
      k.tufts(g, x1 + 34, 306, 954, 334, 30, 17);
      k.tufts(g, x0 - 20, top + 8, x1 + 24, y0 - 4, 12, 23);
      k.paving(g, x0, y0 + 2, x1 - x0, 342 - y0, 5);
      k.curb(g, x0 - 5, y0, 6, 342 - y0);
      k.curb(g, x1 - 1, y0, 6, 342 - y0);
      k.paving(g, 0, 344, W, 92, 8);
      k.curb(g, 0, 338, x0 - 4, 7);
      k.curb(g, x1 + 4, 338, W - x1 - 4, 7);
      // lòng đường
      box(g, 0, 430, W, 9, 0, vertical(g, 430, 439, [[0, '#f7f9fb'], [1, '#98a2b2']]));
      g.fillStyle = vertical(g, 439, H, [[0, '#66708a'], [1, '#535c76']]);
      g.fillRect(0, 439, W, H - 439);
      for (let x = 14; x < W; x += 92) box(g, x, 457, 50, 5, 2, 'rgba(255,255,255,0.75)');
      g.save();
      g.translate(shop.x - 636, shop.y - 100);
      k.tackleShop(g);
      g.restore();
      for (const [x, y, r] of [[x0 - 24, 262, 21], [x1 + 26, 262, 21], [x0 - 24, 310, 17], [x1 + 26, 310, 17], [24, 330, 22], [934, 334, 24]] as const) k.bush(g, x, y, r, x);
      k.sign(g, l.busStop.x - 160, 372, 'KHU', '1');
    },
    props: {
      busStop: busStop(l.busStop, 'Bến Công Viên'),
      board: { box: [board.x - 58, board.y - 92, 116, 104], draw: (g) => k.board(g, board.x, board.y) },
      // hai đèn cùng hàng nên chung một lớp
      lamp: { box: [l.lamp.x - 30, l.lamp.y - 158, W - l.lamp.x * 2 + 46, 166], draw: (g) => (k.lamp(g, l.lamp.x, l.lamp.y), k.lamp(g, W - l.lamp.x - 14, l.lamp.y)) },
    },
  };
}

const LAKE_SHORE = 92;
const farWater: Def['water'] = (g, far, time, px) => {
  k.reflect(g, far, LAKE_SHORE, 136, time, px);
  k.ripples(g, 0, W, LAKE_SHORE, 130, time, 22);
};
/** Vật đứng chung của ba hồ: xe đồ ăn, quầy cá, bến xe, đèn. */
function lakeProps(l: Layout): Def['props'] {
  const [cart, stall] = [l.cart!, l.stall!];
  return {
    cart: { box: [cart.x - 16, cart.y - 126, 96, 136], draw: (g) => k.foodCart(g, cart.x, cart.y) },
    stall: { box: [stall.x - 14, stall.y - 68, 116, 78], draw: (g) => k.fishStall(g, stall.x, stall.y) },
    busStop: busStop(l.busStop, 'Bến Hồ'),
    lamp: lamp(l.lamp, 120),
  };
}
/** Hoa trên mặt nước, cây, ghế đá, quầy đồ câu. */
function lakeSide(g: G, l: Layout): void {
  for (const f of l.flowers!) (f.kind === 'lotus' ? k.lotus : k.waterLily)(g, f.x, f.y);
  const [tree, hut] = [l.tree!, l.hut!];
  const bench = l.bench ?? { x: tree.x + 16, y: tree.y + 2, w: 62 };
  k.tree(g, tree.x, tree.y);
  k.bench(g, bench.x, bench.y, bench.w);
  k.rodHut(g, hut.x, hut.y);
}

/** Hồ Sinh Thái: ao chữ nhật có cầu. */
function bridgeLake(l: Layout, name: string, scene: Scene): Def {
  const pond = l.water!;
  const r = scene.lake!.pond.r * 2;
  const outline = () => {
    const p = new Path2D();
    p.roundRect(pond.x0, pond.y0, pond.x1 - pond.x0, pond.y1 - pond.y0, r);
    return p;
  };
  return {
    shore: LAKE_SHORE,
    water(g, far, time, px) {
      farWater(g, far, time, px);
      k.pondWater(g, time, pond, outline());
    },
    ground(g) {
      k.lawn(g, 128, H);
      line(g, 'rgba(240, 255, 200, 0.9)', 2.4, [0, 129], [W, 129]);
      k.tufts(g, 190, 138, 770, 152, 26, 41);
      k.tufts(g, 4, 300, 84, 344, 9, 47);
      k.tufts(g, 884, 250, 956, 400, 14, 53);
      k.tufts(g, 184, 402, 776, 412, 18, 59);
      k.paving(g, 0, 418, W, 62, 63);
      k.curb(g, 0, 412, W, 7);
      const [west, east] = l.walkways!;
      for (const x of [west!.x0 + 12, east!.x0 + 6]) {
        k.paving(g, x, 134, 72, 284, x);
        k.curb(g, x - 6, 134, 6, 280);
        k.curb(g, x + 72, 134, 6, 280);
      }
      k.cut(g, outline());
      k.stones(g, k.pondEdge(pond, r));
      k.drawBridge(g, l.bridge!);
      lakeSide(g, l);
      k.bush(g, 748, 156, 16, 748);
      k.lakeSign(g, 206, 446, name);
    },
    props: lakeProps(l),
  };
}

/** Hồ Mũi Đá: mũi đất nhô ra hồ lớn. */
function capeLake(l: Layout, name: string): Def {
  const cape = l.cape!;
  // mép xa và mép gần của mặt hồ
  const { y0: SHORE, y1: near } = l.water!;
  return {
    shore: SHORE,
    water(g, far, time, px) {
      k.reflect(g, far, SHORE, near, time, px);
      k.ripples(g, 0, W, SHORE + 6, near - 20, time, 96);
    },
    ground(g) {
      const [left, right, t] = [cape.x0 - 24, cape.x1 + 24, cape.y0 - 18];
      const edge = `M0 392 C80 384 200 396 ${left - 60} 388 C${left - 22} 384 ${left - 14} 366 ${left - 8} 330 C${left - 14} 290 ${left + 2} 250 ${left + 4} ${t + 30} C${left + 6} ${t + 6} ${left + 22} ${t} ${left + 44} ${t} C${left + 90} ${t - 7} ${right - 90} ${t + 6} ${right - 44} ${t} C${right - 20} ${t} ${right - 6} ${t + 8} ${right - 4} ${t + 30} C${right - 2} 250 ${right + 14} 290 ${right + 8} 330 C${right + 14} 366 ${right + 22} 384 ${right + 60} 388 C760 396 880 384 960 392`;
      const land = `${edge} L960 480 L0 480 Z`;
      g.save();
      g.translate(0, 9);
      shape(g, land, '#3b8f92');
      g.restore();
      shape(g, land, vertical(g, t, 420, [[0, '#a8e65c'], [1, '#76c945']]));
      g.strokeStyle = 'rgba(236, 255, 200, 0.85)';
      g.lineWidth = 2.6;
      g.stroke(new Path2D(edge));
      const mid = (cape.x0 + cape.x1) / 2;
      k.paving(g, mid - 56, t + 26, 112, 400 - t, 71);
      k.curb(g, mid - 62, t + 24, 6, 382 - t);
      k.curb(g, mid + 56, t + 24, 6, 382 - t);
      k.paving(g, 0, 414, W, 66, 73);
      k.curb(g, 0, 408, W, 7);
      k.tufts(g, left + 18, t + 14, right - 18, t + 20, 14, 79);
      k.tufts(g, left + 10, t + 40, mid - 72, 392, 30, 83);
      k.tufts(g, mid + 72, t + 40, right - 10, 392, 30, 89);
      k.tufts(g, 210, 398, 330, 404, 8, 97);
      k.tufts(g, 650, 398, 820, 404, 10, 101);
      // đá kè hai bên mũi đất
      const rocks: [number, number][] = [];
      for (let y = t + 26; y < 384; y += 25) rocks.push([left + 2 - (y - t) * 0.05, y], [right - 2 + (y - t) * 0.05, y]);
      k.stones(g, rocks);
      lakeSide(g, l);
      k.bush(g, 318, 404, 17, 5);
      k.bush(g, 642, 404, 17, 6);
      k.lakeSign(g, 420, 452, name);
    },
    props: lakeProps(l),
  };
}

/** Hồ Tròn: vòng lát đá quanh hồ, đài phun nước ở giữa. */
function roundLake(l: Layout, name: string): Def {
  const w = l.water!;
  const R = { x: (w.x0 + w.x1) / 2, y: (w.y0 + w.y1) / 2, rx: (w.x1 - w.x0) / 2, ry: (w.y1 - w.y0) / 2 };
  const disc = (grow: number): Path2D => {
    const p = new Path2D();
    p.ellipse(R.x, R.y, R.rx + grow, R.ry + grow * 0.75, 0, 0, Math.PI * 2);
    return p;
  };
  return {
    shore: LAKE_SHORE,
    water(g, far, time, px) {
      farWater(g, far, time, px);
      k.pondWater(g, time, w, disc(0));
      k.fountain(g, R.x, R.y, time);
    },
    ground(g) {
      k.lawn(g, 128, H);
      line(g, 'rgba(240, 255, 200, 0.9)', 2.4, [0, 129], [W, 129]);
      k.tufts(g, 110, 136, 850, 150, 26, 107);
      k.tufts(g, 110, 350, 200, 400, 14, 109);
      k.tufts(g, 770, 330, 950, 400, 22, 113);
      k.paving(g, 0, 424, W, 56, 63);
      k.curb(g, 0, 418, W, 7);
      g.save();
      g.fillStyle = '#eef2f6';
      g.fill(disc(62));
      g.clip(disc(57));
      k.paving(g, R.x - R.rx - 72, R.y - R.ry - 60, (R.rx + 72) * 2, (R.ry + 60) * 2, 121);
      g.restore();
      k.cut(g, disc(0));
      const ring: [number, number][] = [];
      for (let i = 0; i < 62; i++) {
        // chia đều theo chiều dài cung, không theo góc
        let a = (i / 62) * Math.PI * 2;
        a -= 0.27 * Math.sin(2 * a);
        ring.push([R.x + Math.cos(a) * (R.rx + 1), R.y + Math.sin(a) * (R.ry + 1)]);
      }
      k.stones(g, ring);
      lakeSide(g, l);
      for (const [x, y, r] of [[884, 270, 15], [140, 410, 15]] as const) k.bush(g, x, y, r, x);
      k.lakeSign(g, 306, 456, name);
    },
    props: lakeProps(l),
  };
}

const BUILD: Record<SceneId, (l: Layout, name: string, scene: Scene) => Def> = { village: town, lake_eco: bridgeLake, lake_deep: capeLake, lake_moon: roundLake };

export interface SceneArt {
  /** Vẽ trời, thành phố, nước và mặt đất; gọi trước khi vẽ người. */
  drawGround(g: G, time: number): void;
  /** Vật đứng theo tên trong `sceneProps`. */
  drawProp(g: G, id: StandingId): void;
  /** Phủ hoàng hôn hoặc đêm; gọi sau người và vật, trước tên. */
  drawSky(g: G, sky: Sky, time: number): void;
}

const warm = (x: number, y: number, r: number): Light => ({ x, y, r, color: '#ffb45e', a: 0.6 });
const cool = (x: number, y: number, r: number): Light => ({ x, y, r, color: '#9fdcff', a: 0.45 });
const lampGlow = (x: number, y: number): Light[] => [{ x, y: y - 124, r: 100, color: '#ffcf7a', a: 0.7 }, { x, y, r: 85, color: '#e79a45', a: 0.35 }];
/** Quầng sáng ban đêm, đặt theo chỗ của đèn, quầy và bến xe. */
function lightsOf({ lamp: at, busStop: stop, shop, cart, hut, bridge, water, cape }: Layout): Light[] {
  if (shop) return [...lampGlow(at.x, at.y), ...lampGlow(W - at.x - 14, at.y), cool(stop.x - 28, stop.y - 68, 110), warm(shop.x + 64, shop.y + 126, 70), cool(shop.x + 160, shop.y + 112, 90)];
  return [
    ...lampGlow(at.x, at.y),
    cool(stop.x - 4, stop.y - 40, 70),
    warm(cart!.x + 32, cart!.y - 60, 90),
    warm(hut!.x + 36, hut!.y - 38, 70),
    // dãy đèn dọc thành cầu
    ...(bridge ? Array.from({ length: Math.floor((bridge.x1 - bridge.x0 - 16) / 74) + 1 }, (_, i) => warm(bridge.x0 + 8 + i * 74, bridge.y0 - 24, 30)) : []),
    // đài phun nước giữa hồ tròn
    ...(water && !bridge && !cape ? [{ x: (water.x0 + water.x1) / 2, y: (water.y0 + water.y1) / 2 - 18, r: 110, color: '#7fd0ff', a: 0.5 }] : []),
  ];
}

/** Vẽ sẵn các lớp ở `px` điểm ảnh thật cho mỗi đơn vị của khung 960x480. */
export function bakeScene(id: SceneId, px: number): SceneArt {
  const layout = layoutOf(SCENES[id]);
  const def = BUILD[id](layout, sceneName(id), SCENES[id]);
  const lights = lightsOf(layout);
  const bake = (x: number, y: number, w: number, h: number, draw: (g: G) => void) => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(w * px);
    canvas.height = Math.ceil(h * px);
    const g = canvas.getContext('2d')!;
    g.scale(px, px);
    g.translate(-x, -y);
    draw(g);
    return { canvas, x, y, w: canvas.width / px, h: canvas.height / px };
  };
  const far = bake(0, 0, W, H, k.far(def.shore));
  const ground = bake(0, 0, W, H, def.ground);
  const props = new Map(Object.entries(def.props).map(([name, p]) => [name as StandingId, bake(...p.box, p.draw)]));
  const city = bake(0, 0, W, H, (g) => cityLights(g, def.shore, [ground, ...props.values()]));
  const paintSky = skyPainter(def.shore, lights, city.canvas);
  const paste = (g: G, l: typeof far) => g.drawImage(l.canvas, l.x, l.y, l.w, l.h);
  return {
    drawGround(g, time) {
      paste(g, far);
      def.water(g, far.canvas, time, px);
      paste(g, ground);
    },
    drawProp: (g, name) => paste(g, props.get(name)!),
    drawSky: paintSky,
  };
}
