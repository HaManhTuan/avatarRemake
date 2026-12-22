/** `mono` cho lượt câu và nghỉ, không bị ảnh hưởng khi chỉnh giờ máy; `wall` chỉ cho ngày và phiên. */
export interface Clock {
  mono(): number;
  wall(): number;
}

/** Ngày theo giờ máy, dạng YYYY-MM-DD. */
export function dayOf(wall: number): string {
  const d = new Date(wall);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
