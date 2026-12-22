import { FRAME } from './bakeCharacter.ts';
import type { Pixels } from './pixelArt.ts';

const baked = new WeakMap<Pixels, HTMLCanvasElement>();

/** Đưa hình điểm ảnh vào một canvas để trình duyệt chép được. */
export function toCanvas(p: Pixels): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = p.width;
  c.height = p.height;
  c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(p.data), p.width, p.height), 0, 0);
  return c;
}

/** Vẽ nhân vật với bàn chân đặt tại (x, y); quay trái bằng cách lật hình. */
export function drawFrame(ctx: CanvasRenderingContext2D, frame: Pixels, x: number, y: number, faceLeft = false): void {
  ctx.save();
  ctx.translate(x, y);
  if (faceLeft) ctx.scale(-1, 1);
  let image = baked.get(frame);
  if (!image) baked.set(frame, (image = toCanvas(frame)));
  ctx.drawImage(image, -FRAME.anchorX, -FRAME.anchorY);
  ctx.restore();
}

/** Tên trên đầu nhân vật: chữ vàng viền sẫm, vẽ ở cỡ màn hình để dấu tiếng Việt vẫn rõ. */
export function drawName(ctx: CanvasRenderingContext2D, name: string, x: number, y: number, color = '#ffe95c'): void {
  const m = ctx.getTransform();
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = "bold 13px Tahoma, 'DejaVu Sans Condensed', Verdana, sans-serif";
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#10303d';
  ctx.strokeText(name, x * m.a, (y - 48) * m.d);
  ctx.fillStyle = color;
  ctx.fillText(name, x * m.a, (y - 48) * m.d);
  ctx.restore();
}
