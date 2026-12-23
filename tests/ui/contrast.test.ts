import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const css = readFileSync('src/ui/frame.css', 'utf8');
const token = (name: string) => {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`));
  if (!m) throw new Error(`thiếu màu --${name}`);
  return m[1]!;
};
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

// chữ / nền, đúng các cặp đang dùng trong src/ui
const PAIRS = [
  ['foam', 'deep'], ['straw', 'deep'], ['ink', 'foam'], ['ink', 'mist'], ['ink', 'straw'], ['foam', 'lake'],
  ['foam', 'float'], ['foam', 'leaf'], ['muted', 'foam'], ['muted', 'mist'], ['float-text', 'foam'], ['float-text', 'mist'],
];

test.each(PAIRS)('TC-T23.6 (NFR7): chữ %s trên nền %s từ 4.5:1', (text, bg) => {
  const [a, b] = [luminance(token(text!)), luminance(token(bg!))].sort((x, y) => y - x);
  expect((a! + 0.05) / (b! + 0.05)).toBeGreaterThanOrEqual(4.5);
});

test('TC-T23.6 (NFR7): không chỗ nào trong CSS đặt chữ dưới 12px', () => {
  const sizes = [css, readFileSync('src/ui/hud.css', 'utf8')].flatMap((text) => [...text.matchAll(/font(?:-size)?:\s*(?:[a-z]+ )?([\d.]+)(px|\w+|%)/g)]);
  expect(sizes.length).toBeGreaterThan(8);
  for (const [rule, size, unit] of sizes) {
    expect(unit, rule).toBe('px');
    expect(Number(size), rule).toBeGreaterThanOrEqual(12);
  }
});
