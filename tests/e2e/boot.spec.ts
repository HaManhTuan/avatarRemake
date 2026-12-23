import { readdirSync, readFileSync } from 'node:fs';
import { expect, PROD_URL, test } from '../setup.ts';

test.describe('tải lỗi', () => {
  test.use({ allowErrors: true });

  test('TC-T1.3: chặn bundle chính thì có nút Thử lại, bấm là tải lại được', async ({ page }) => {
    await page.route('**/assets/*.js', (r) => r.abort());
    await page.goto('/');
    const retry = page.getByRole('button', { name: 'Thử lại' });
    await expect(retry).toBeVisible();
    await page.unroute('**/assets/*.js');
    await retry.click();
    await expect(page.locator('html')).toHaveAttribute('data-boot', 'ready');
    await expect(retry).toBeHidden();
  });

  test('bundle treo quá 10 giây thì báo lỗi', async ({ page }) => {
    await page.clock.install();
    await page.route('**/assets/*.js', () => {});
    await page.goto('/', { waitUntil: 'commit' });
    await expect(page.getByText('Đang tải')).toBeVisible();
    await page.clock.runFor(10_500);
    await expect(page.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  });
});

test('TC-T1.4: cổng đặt hạt giống chỉ có ở bản build test', async ({ page }) => {
  await page.goto('/?seed=7');
  await expect(page.locator('html')).toHaveAttribute('data-boot', 'ready');
  expect(await page.evaluate(() => (window as any).__gameTest?.seed)).toBe(7);

  await page.goto(`${PROD_URL}?seed=7`);
  await expect(page.locator('html')).toHaveAttribute('data-boot', 'ready');
  expect(await page.evaluate(() => '__gameTest' in window)).toBe(false);
  const js = readdirSync('dist/assets').filter((f) => f.endsWith('.js'));
  expect(js.length).toBeGreaterThan(0);
  for (const f of js) expect(readFileSync(`dist/assets/${f}`, 'utf8')).not.toMatch(/__gameTest|Thử mệt|Thử khỏe/);
});
