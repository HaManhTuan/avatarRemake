/** Một hình điểm ảnh RGBA, chạy được cả ngoài trình duyệt. */
export interface Pixels {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export type Palette = Record<string, string>;

export const blank = (width: number, height: number): Pixels => ({
  width,
  height,
  data: new Uint8ClampedArray(width * height * 4),
});

const rgb = new Map<string, [number, number, number]>();
export function parseColor(hex: string): [number, number, number] {
  let c = rgb.get(hex);
  if (!c) {
    const n = parseInt(hex.slice(1), 16);
    rgb.set(hex, (c = [n >> 16, (n >> 8) & 255, n & 255]));
  }
  return c;
}

export function plot(p: Pixels, x: number, y: number, hex: string): void {
  if (x < 0 || y < 0 || x >= p.width || y >= p.height) return;
  p.data.set([...parseColor(hex), 255], (y * p.width + x) * 4);
}

/** Đổi các dòng ký tự thành điểm ảnh. Dấu chấm là trong suốt. */
export function fromRows(rows: string[], palette: Palette): Pixels {
  const width = rows[0]!.length;
  const p = blank(width, rows.length);
  rows.forEach((row, y) => {
    if (row.length !== width) throw new Error(`dòng ${y} dài ${row.length}, cần ${width}: ${row}`);
    [...row].forEach((c, x) => {
      if (c === '.') return;
      const color = palette[c];
      if (!color) throw new Error(`không có màu "${c}" ở dòng ${y}`);
      plot(p, x, y, color);
    });
  });
  return p;
}

const flip = (row: string) => [...row].reverse().join('');
export const flipRows = (rows: string[]) => rows.map(flip);
/** Vẽ nửa trái, nửa phải soi gương. */
export const mirrored = (half: string[]) => half.map((r) => r + flip(r));

/** Chép hình, bỏ qua điểm trong suốt. */
export function stamp(dst: Pixels, src: Pixels, x: number, y: number): void {
  for (let sy = 0; sy < src.height; sy++)
    for (let sx = 0; sx < src.width; sx++) {
      const i = (sy * src.width + sx) * 4;
      const [dx, dy] = [x + sx, y + sy];
      if (!src.data[i + 3] || dx < 0 || dy < 0 || dx >= dst.width || dy >= dst.height) continue;
      dst.data.set(src.data.subarray(i, i + 4), (dy * dst.width + dx) * 4);
    }
}
