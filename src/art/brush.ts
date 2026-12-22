// Cọ vẽ nét mịn dùng chung cho cảnh, nhân vật và biểu tượng.
export type G = CanvasRenderingContext2D;
export type Stops = [number, string][];

export function vertical(g: G, y0: number, y1: number, stops: Stops): CanvasGradient {
  const grad = g.createLinearGradient(0, y0, 0, y1);
  for (const [t, c] of stops) grad.addColorStop(t, c);
  return grad;
}
export function horizontal(g: G, x0: number, x1: number, stops: Stops): CanvasGradient {
  const grad = g.createLinearGradient(x0, 0, x1, 0);
  for (const [t, c] of stops) grad.addColorStop(t, c);
  return grad;
}
export function glow(g: G, x: number, y: number, r: number, color: string, alpha: number): void {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, color);
  grad.addColorStop(1, `${color}00`);
  g.save();
  g.globalAlpha *= alpha;
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
}
export function box(g: G, x: number, y: number, w: number, h: number, r: number | number[], fill: string | CanvasGradient): void {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
export function oval(g: G, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient, turn = 0): void {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  g.fill();
}
/** Tô một hình khai báo bằng chuỗi đường SVG. */
export function shape(g: G, d: string, fill: string | CanvasGradient): void {
  g.fillStyle = fill;
  g.fill(new Path2D(d));
}
export function line(g: G, color: string, width: number, ...pts: [number, number][]): void {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
}
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
/** Số giả ngẫu nhiên cố định theo thứ tự. */
export const rand = (i: number, k = 0): number => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
