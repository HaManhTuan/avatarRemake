import { expect, test } from '../setup.ts';

const scroll = () => {
  const d = document.documentElement;
  return { x: d.scrollWidth > d.clientWidth, y: d.scrollHeight > d.clientHeight };
};

test('TC-T1.1: khung 960x580 ở giữa, không có thanh cuộn', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-boot', 'ready');
  expect(await page.locator('#frame').boundingBox()).toEqual({ x: 203, y: 94, width: 960, height: 580 });
  const heights = async (s: string) => (await page.locator(s).boundingBox())!.height;
  expect([await heights('#hud'), await heights('#stage'), await heights('#bar')]).toEqual([44, 480, 56]);
  expect(await page.evaluate(scroll)).toEqual({ x: false, y: false });
});

test('TC-T1.2: cửa sổ nhỏ thì khung giữ nguyên và cuộn được tới mọi góc', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 400 });
  await page.goto('/');
  expect(await page.locator('#frame').boundingBox()).toEqual({ x: 0, y: 0, width: 960, height: 580 });
  expect(await page.evaluate(scroll)).toEqual({ x: true, y: true });
});
