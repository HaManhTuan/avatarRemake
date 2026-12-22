import { expect, test } from 'vitest';
import { arrowOf } from '../../src/platform/input.ts';

const key = (code: string, repeat = false) => ({ code, repeat });

test('TC-T7.11: mũi tên và WASD là cùng một phím', () => {
  expect(['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'].map((c) => arrowOf(key(c)))).toEqual(['up', 'left', 'down', 'right']);
  expect(['KeyW', 'KeyA', 'KeyS', 'KeyD'].map((c) => arrowOf(key(c)))).toEqual(['up', 'left', 'down', 'right']);
  expect(arrowOf(key('KeyQ'))).toBeNull();
});

test('TC-T7.12: giữ phím chỉ tính một lần', () => {
  expect(arrowOf(key('ArrowUp', true))).toBeNull();
});
