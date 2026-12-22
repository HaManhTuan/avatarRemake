// Phóng khung 960x580 theo cửa sổ (FR26).
const WIDTH = 960;
const HEIGHT = 580;

export const fitScale = (width: number, height: number): number => Math.max(1, Math.min(2, width / WIDTH, height / HEIGHT));
/** Số điểm ảnh thật của canvas trên mỗi đơn vị 960x480, tối đa 3 lần cho đỡ tốn bộ nhớ. */
export const canvasRatio = (scale: number, devicePixelRatio: number): number => Math.min(3, scale * devicePixelRatio);

/** `shell` giữ đúng cỡ đã phóng để căn giữa và cuộn đúng. `onRatio` gọi ngay một lần, sau đó khi cửa sổ đứng yên 200 ms. */
export function attachFit(shell: HTMLElement, frame: HTMLElement, onRatio: (ratio: number) => void): void {
  let timer = 0;
  const apply = () => {
    const scale = fitScale(window.innerWidth, window.innerHeight);
    shell.style.width = `${Math.floor(WIDTH * scale)}px`;
    shell.style.height = `${Math.floor(HEIGHT * scale)}px`;
    frame.style.transform = `scale(${scale})`;
    return canvasRatio(scale, window.devicePixelRatio);
  };
  onRatio(apply());
  window.addEventListener('resize', () => {
    const ratio = apply();
    clearTimeout(timer);
    timer = window.setTimeout(() => onRatio(ratio), 200);
  });
}
