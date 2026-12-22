import { readFileSync } from 'node:fs';
import { expect, test } from '../setup.ts';

const SAVE = 'avatar_fishing_mvp_save_v1';
const BACKUP = 'avatar_fishing_mvp_save_backup';
const ready = 'html[data-boot="ready"]';

test('TC-T4.5: F5 ở Hồ Hoàng Hôn thì mọi giá trị và cảnh giữ nguyên', async ({ page }) => {
  const save = JSON.parse(readFileSync('tests/fixtures/deep-lake.json', 'utf8'));
  await page.goto('/');
  await page.evaluate(([k, v]) => localStorage.setItem(k!, v!), [SAVE, JSON.stringify(save)]);
  for (let i = 0; i < 2; i++) {
    await page.reload();
    await page.waitForSelector(ready);
    expect(await page.evaluate(() => (window as any).__gameTest.view())).toMatchObject({
      phase: 'free',
      scene: 'lake_deep',
      hud: { xu: 320, stamina: 64, hunger: 71, durability: 41, maxDurability: 60, baitId: 'worm', baitCount: 3, basketCount: 4 },
      bag: ['bread'],
      basket: save.basket,
    });
  }
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), SAVE)).toEqual(save);
});

test('TC-T4.3: bản lưu hỏng thì báo, giữ bản sao và mời chơi mới', async ({ page }) => {
  await page.goto('/');
  await page.evaluate((k) => localStorage.setItem(k, '{"version":1,'), SAVE);
  await page.reload();
  const dialog = page.getByRole('alertdialog', { name: 'Dữ liệu lưu bị hỏng' });
  await expect(dialog).toContainText('đã giữ một bản sao');
  expect(await page.evaluate((k) => localStorage.getItem(k), BACKUP)).toBe('{"version":1,');
  await dialog.getByRole('button', { name: 'Chơi mới' }).click();
  await page.getByLabel('Tên nhân vật').fill('Bờm');
  await page.getByRole('button', { name: 'Bắt đầu' }).click();
  await page.reload();
  await page.waitForSelector(ready);
  await expect(dialog).toHaveCount(0);
  expect((await page.evaluate(() => (window as any).__gameTest.view())).player.name).toBe('Bờm');
  expect(await page.evaluate((k) => localStorage.getItem(k), BACKUP)).toBe('{"version":1,');
});

test('TC-T4.4: localStorage bị chặn thì vẫn chơi được và có cảnh báo', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('chặn', 'SecurityError'); } });
  });
  await page.goto('/');
  await expect(page.getByText('Tiến độ sẽ không được lưu')).toBeVisible();
  await page.getByLabel('Tên nhân vật').fill('Bờm');
  await page.getByRole('button', { name: 'Bắt đầu' }).click();
  await expect(page.getByRole('dialog', { name: 'Tạo nhân vật' })).toHaveCount(0);
  await expect(page.getByText('Tiến độ sẽ không được lưu')).toBeVisible();
  expect((await page.evaluate(() => (window as any).__gameTest.view())).scene).toBe('village');
});

test.describe('game gặp lỗi', () => {
  test.use({ allowErrors: true });

  for (const [name, fail] of [
    ['lỗi ném ra', () => void setTimeout(() => { throw new Error('thử'); })],
    ['promise bị từ chối', () => void Promise.reject(new Error('thử'))],
  ] as const)
    test(`TC-T4.11: ${name} rồi đóng trang thì bản lưu trên đĩa không đổi`, async ({ page }) => {
      const good = readFileSync('tests/fixtures/deep-lake.json', 'utf8');
      await page.goto('/');
      await page.evaluate(([k, v]) => localStorage.setItem(k!, v!), [SAVE, good]);
      await page.reload();
      await page.waitForSelector(ready);
      await page.evaluate(fail);
      const dialog = page.getByRole('alertdialog', { name: 'Game gặp lỗi' });
      await expect(dialog).toBeVisible();
      // đánh dấu bản trên đĩa để biết có ai ghi đè không
      await page.evaluate((k) => localStorage.setItem(k, localStorage.getItem(k)!.replace('"xu": 320', '"xu": 321').replace('"xu":320', '"xu":321')), SAVE);
      await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
      expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).currency.xu, SAVE)).toBe(321);
      await dialog.getByRole('button', { name: 'Tải lại' }).click();
      await expect(dialog).toHaveCount(0);
      expect((await page.evaluate(() => (window as any).__gameTest.view())).hud.xu).toBe(321);
    });
});
