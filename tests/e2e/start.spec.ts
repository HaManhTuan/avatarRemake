import type { Page } from '@playwright/test';
import { expect, test } from '../setup.ts';

const SAVE = 'avatar_fishing_mvp_save_v1';
const saved = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), SAVE);
const view = (page: Page) => page.evaluate(() => (window as any).__gameTest.view());
const form = (page: Page) => page.getByRole('dialog', { name: 'Tạo nhân vật' });

test('TC-T4.1: nhập tên, chọn Nam và bộ đồ 1 thì vào làng với đồ khởi đầu', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Tên nhân vật').fill('Bờm_9x');
  await page.getByText('Nam', { exact: true }).click();
  await page.getByText('Bộ 1').click();
  await page.getByRole('button', { name: 'Bắt đầu' }).click();
  await expect(form(page)).toHaveCount(0);
  expect(await view(page)).toMatchObject({ phase: 'free', scene: 'village', hud: { xu: 500, stamina: 100, hunger: 100, durability: 30, baitCount: 10 } });
  expect(await saved(page)).toMatchObject({ profile: { name: 'Bờm_9x', gender: 'male', outfitId: 'male1' }, currency: { xu: 500 }, equipment: { rods: { bamboo_old: 30 }, baits: { rice: 10, worm: 2 } } });
});

test('chỉ dùng bàn phím cũng tạo được nhân vật Nữ, bộ đồ 2', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByLabel('Tên nhân vật')).toBeFocused();
  await page.keyboard.type('Bống');
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(form(page)).toHaveCount(0);
  expect((await saved(page)).profile).toEqual({ name: 'Bống', gender: 'female', outfitId: 'female2' });
});

test('TC-T4.2: tên sai thì báo lỗi dưới ô nhập, không tạo bản lưu', async ({ page }) => {
  await page.goto('/');
  const name = page.getByLabel('Tên nhân vật');
  for (const [text, error] of [['A', 'Tên cần từ 2 đến 12 ký tự.'], ['Mười ba ký tự', 'Tên cần từ 2 đến 12 ký tự.'], ['Bờm😀', 'Tên chỉ gồm chữ, số, dấu cách và gạch dưới.']] as const) {
    await name.fill(text);
    await expect(name).toHaveAttribute('aria-invalid', 'false');
    await page.getByRole('button', { name: 'Bắt đầu' }).click();
    await expect(name).toHaveAccessibleDescription(error);
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    const [input, message] = [await name.boundingBox(), await page.getByText(error).boundingBox()];
    expect(message!.y).toBeGreaterThanOrEqual(input!.y + input!.height);
    await expect(name).toBeFocused();
  }
  expect(await saved(page)).toBeNull();
});

test('TC-T4.7: F5 hoặc ẩn tab ở màn tạo nhân vật thì không ghi gì', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Tên nhân vật').fill('Bờm');
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  await page.reload();
  await expect(form(page)).toBeVisible();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});
