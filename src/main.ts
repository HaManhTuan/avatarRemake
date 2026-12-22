import { SCENE_HEIGHT, SCENE_WIDTH } from './core/index.ts';

const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
const ctx = canvas.getContext('2d')!;
ctx.imageSmoothingEnabled = false;
ctx.scale(canvas.width / SCENE_WIDTH, canvas.height / SCENE_HEIGHT);

// Chỉ có ở `vite build --mode test`; bản thật bị cắt cả khối này khi build.
if (import.meta.env.MODE === 'test') {
  const seed = new URLSearchParams(location.search).get('seed');
  Object.assign(window, { __gameTest: { seed: seed === null ? null : Number(seed) } });
}

document.documentElement.dataset.boot = 'ready';
