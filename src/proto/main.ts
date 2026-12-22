// Trang mẫu phong cách khu phố hiện đại cho chủ dự án duyệt. Không nằm trong game.
import type { Point, TargetId } from '../core/types.ts';
import { clamp, type G, mix } from './brush.ts';
import { drawCharacter, type Who } from './character.ts';
import { BRIDGE, CAPE, type MapDef, ROUND, TOWN } from './maps.ts';
import { BRIDGE_SCENE, CAPE_SCENE, drawArrow, drawBus, drawCityLights, drawSky, H, ROUND_SCENE, type SceneDef, skyAt, TOWN_SCENE, W } from './scene.ts';

const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
const routes = document.querySelector<HTMLElement>('#routes')!;
const px = Math.min(3, Math.max(2, Math.ceil(devicePixelRatio)));
const size = (c: HTMLCanvasElement): G => {
  c.width = W * px;
  c.height = H * px;
  const g = c.getContext('2d')!;
  g.scale(px, px);
  return g;
};
const layer = (draw: (g: G) => void): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  draw(size(c));
  return c;
};
const g = size(canvas);
interface Place {
  def: SceneDef;
  map: MapDef;
  /** Bạn câu minh họa: chỗ đứng và hướng quay. */
  friends: [Who, string, Point, number][];
}
const PLACES = {
  town: { def: TOWN_SCENE, map: TOWN, friends: [['female', 'Bống_8x', { x: 300, y: 206 }, -1]] },
  bridge: { def: BRIDGE_SCENE, map: BRIDGE, friends: [['female', 'Bống_8x', { x: 398, y: 184 }, -1]] },
  cape: { def: CAPE_SCENE, map: CAPE, friends: [['female', 'Bống_8x', { x: 292, y: 140 }, 1], ['male', 'Tèo_97', { x: 188, y: 182 }, -1]] },
  round: { def: ROUND_SCENE, map: ROUND, friends: [['female', 'Bống_8x', { x: 366, y: 173 }, -1], ['male', 'Tèo_97', { x: 176, y: 94 }, 1]] },
} satisfies Record<string, Place>;
type PlaceId = keyof typeof PLACES;
const bake = ({ def, map, friends }: Place) => {
  const ground = layer(def.ground);
  const props = def.props.map((p) => ({ y: p.y, image: layer(p.draw) }));
  const people = [
    ...map.npcs.map((n) => new Walker(looks[n.id]!, n.name, n, n.id === 'rod_shop' ? -1 : 1)),
    ...friends.map(([who, name, at, face]) => {
      const w = new Walker(who, name, at, face);
      w.float = map.cast(at, face)?.float ?? null;
      return w;
    }),
  ];
  return { def, map, people, far: layer(def.far), ground, props, city: layer((c) => drawCityLights(c, def, [ground, ...props.map((p) => p.image)])) };
};

/** Vị trí giữ theo hệ 480x240 của core, vẽ gấp đôi. */
class Walker {
  path: Point[] = [];
  target: TargetId | null = null;
  speed = 0;
  walked = 0;
  face = 1;
  turn = 1;
  float: Point | null = null;
  who: Who;
  name: string;
  at: Point;
  constructor(who: Who, name: string, at: Point, face = 1) {
    this.who = who;
    this.name = name;
    this.at = at;
    this.face = this.turn = face;
  }
  step(dt: number): void {
    const next = this.path[0];
    let left = 0;
    for (let i = 0, from = this.at; i < this.path.length; from = this.path[i++]!) left += Math.hypot(this.path[i]!.x - from.x, this.path[i]!.y - from.y);
    const wanted = next ? Math.min(82, 14 + left * 3.6) : 0;
    this.speed += clamp(wanted - this.speed, -460 * dt, 330 * dt);
    if (next) {
      const [dx, dy] = [next.x - this.at.x, next.y - this.at.y];
      const d = Math.hypot(dx, dy);
      const move = Math.min(d, this.speed * dt);
      if (Math.abs(dx) > 1) this.face = Math.sign(dx);
      if (d <= move + 0.01) {
        this.at = next;
        this.path.shift();
        if (!this.path.length) arrived(this);
      } else this.at = { x: this.at.x + (dx / d) * move, y: this.at.y + (dy / d) * move };
      this.walked += move * 2;
    }
    this.turn += clamp(this.face - this.turn, -11 * dt, 11 * dt);
  }
  get scale(): number {
    return mix(0.8, 0.98, clamp((this.at.y - 110) / 120, 0, 1));
  }
  draw(time: number): void {
    drawCharacter(g, this.who, this.at.x * 2, this.at.y * 2, this.scale, { walked: this.walked / this.scale, stride: clamp(this.speed / 46, 0, 1), turn: this.turn, time: time + this.name.length, float: this.float });
  }
  drawName(): void {
    const [x, y] = [this.at.x * 2, this.at.y * 2 - 128 * this.scale];
    g.font = "700 13px 'Segoe UI', 'Noto Sans', 'DejaVu Sans', sans-serif";
    g.textAlign = 'center';
    g.lineJoin = 'round';
    g.lineWidth = 4;
    g.strokeStyle = 'rgba(38, 46, 82, 0.9)';
    g.strokeText(this.name, x, y);
    g.fillStyle = this === boy ? '#ffe34d' : '#ffffff';
    g.fillText(this.name, x, y);
  }
}
const looks: Partial<Record<TargetId, Who>> = { rod_shop: 'angler', food_shop: 'vendor', fish_shop: 'buyer' };
const boy = new Walker('male', 'Bờm_9x', TOWN.spawn);
/** Chỉ giữ hình của cảnh đang đứng, để không tốn bộ nhớ cho cả 4 cảnh. */
let here: PlaceId = 'town';
let scene = bake(PLACES.town);

/** Trời theo giờ trên máy người chơi; thanh trượt chỉ để xem thử. */
const live = document.querySelector<HTMLInputElement>('#live')!;
const hourInput = document.querySelector<HTMLInputElement>('#hour')!;
const clock = document.querySelector<HTMLElement>('#clock')!;
hourInput.addEventListener('input', () => (live.checked = false));
function hourNow(): number {
  const d = new Date();
  const hour = live.checked ? d.getHours() + d.getMinutes() / 60 : Number(hourInput.value);
  if (live.checked) hourInput.value = String(hour);
  const text = `${Math.floor(hour)} giờ ${String(Math.floor((hour % 1) * 60)).padStart(2, '0')}`;
  if (clock.textContent !== text) clock.textContent = text;
  return hour;
}

/** Xe chạy vào bến, đón khách, chạy đi rồi mới đổi cảnh. */
let ride: { to: PlaceId; t: number } | null = null;
let fade = 0;
const ARRIVE = 1.3;
const BOARD = 0.7;
const LEAVE = 1.2;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

function arrived(w: Walker): void {
  if (w !== boy) return;
  if (w.target === 'bus_stop') {
    if (here === 'town') routes.hidden = false;
    else ride = { to: 'town', t: 0 };
  }
const cast = w.target ? null : scene.map.cast(w.at, w.face);
  if (cast) ({ float: w.float, face: w.face } = cast);
}
canvas.addEventListener('click', (e) => {
  if (ride || !routes.hidden) return;
  const b = canvas.getBoundingClientRect();
  const { map } = scene;
  const { to, target } = map.resolve({ x: ((e.clientX - b.left) / b.width) * 480, y: ((e.clientY - b.top) / b.height) * 240 });
  boy.float = null;
  boy.target = target;
  boy.path = map.path(boy.at, to).slice(1);
});
routes.addEventListener('click', (e) => {
  const pick = (e.target as Element).closest<HTMLElement>('button');
  if (!pick) return;
  routes.hidden = true;
  if (pick.dataset.to) ride = { to: pick.dataset.to as PlaceId, t: 0 };
});

let last = performance.now();
function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = now / 1000;
  if (ride) {
    ride.t += dt;
    if (ride.t > ARRIVE + BOARD + LEAVE) {
      here = ride.to;
      scene = bake(PLACES[here]);
      ride = null;
      boy.at = scene.map.spawn;
      boy.face = boy.turn = 1;
    }
  }
  fade = clamp(fade + (ride && ride.t > ARRIVE + BOARD + 0.6 ? 2.4 : -2.4) * dt, 0, 1);

  const { def, far, ground, props, city } = scene;
  g.drawImage(far, 0, 0, W, H);
  def.water(g, far, time, px);
  g.drawImage(ground, 0, 0, W, H);
  const boarded = !!ride && ride.t > ARRIVE + 0.35;
  const people = [...scene.people, ...(boarded ? [] : [boy])];
  for (const w of people) w.step(dt);
  const order = [...props.map((p) => ({ y: p.y, draw: () => g.drawImage(p.image, 0, 0, W, H) })), ...people.map((w) => ({ y: w.at.y * 2, draw: () => w.draw(time) }))];
  for (const o of order.sort((a, b) => a.y - b.y)) o.draw();
  if (ride) {
    const stop = here === 'town' ? 236 : 150;
    const x = ride.t < ARRIVE ? mix(-190, stop, easeOut(ride.t / ARRIVE)) : ride.t < ARRIVE + BOARD ? stop : stop + ((ride.t - ARRIVE - BOARD) / LEAVE) ** 2 * 960;
    drawBus(g, x, 470, x);
  }
  drawSky(g, def, city, skyAt(hourNow()), time);
  if (!ride) for (const a of def.arrows) drawArrow(g, a.x, a.y, a.text, time);
  for (const w of people) w.drawName();
  if (fade > 0) {
    g.fillStyle = `rgba(20, 28, 58, ${fade})`;
    g.fillRect(0, 0, W, H);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
document.body.dataset.ready = 'true';
