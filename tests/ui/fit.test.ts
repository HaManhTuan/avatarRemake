import { expect, test } from 'vitest';
import { canvasRatio, fitScale } from '../../src/ui/fit.ts';

test('AC-FR26.1: hệ số phóng theo cạnh hẹp hơn, từ 1 tới 2', () => {
  expect(fitScale(1366, 768)).toBeCloseTo(1.324, 2);
  expect(fitScale(1920, 950)).toBeCloseTo(1.638, 2);
  expect(fitScale(700, 400)).toBe(1);
  expect(fitScale(3840, 2160)).toBe(2);
});

test('canvas có số điểm ảnh thật theo độ phóng và màn hình, tối đa 3 lần', () => {
  expect(canvasRatio(1.5, 1)).toBe(1.5);
  expect(canvasRatio(1.5, 2)).toBe(3);
  expect(canvasRatio(2, 2)).toBe(3);
});
