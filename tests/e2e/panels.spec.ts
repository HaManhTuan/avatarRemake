import type { Page } from '@playwright/test';
import type { Save } from '../../src/core/save.ts';
import { expect, test } from '../setup.ts';
import { click, fixture, goTo, openRaw, view } from './helpers.ts';

const routes = (page: Page) => page.getByRole('dialog', { name: 'Bến xe buýt' });

async function openRoutes(page: Page, xu: number, iron = false) {
  const save: Save = JSON.parse(fixture());
  save.location = { sceneId: 'village', unlockedLakes: ['lake_eco'] };
  save.currency.xu = xu;
  if (iron) save.equipment.rods.iron_rod = 100;
  await openRaw(page, JSON.stringify(save));
  await goTo(page, 'village', 'bus_stop');
  await expect(routes(page)).toBeVisible();
}

test('TC-T25.18: bảng tuyến dùng được chỉ bằng bàn phím', async ({ page }) => {
  await openRoutes(page, 9000);
  const panel = routes(page);
  const focusInside = () => panel.evaluate((el) => el.contains(document.activeElement));
  // có nút được chọn ngay khi mở
  await expect(panel.getByRole('listitem').filter({ hasText: 'Hồ Sinh Thái' }).getByRole('button')).toBeFocused();
  const buttons = await panel.locator('button:not([disabled])').count();
  for (const key of ['Tab', 'Shift+Tab'])
    for (let i = 0; i <= buttons; i++) {
      await page.keyboard.press(key);
      expect(await focusInside(), `${key} ${i}`).toBe(true);
    }
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  expect(await view(page)).toMatchObject({ phase: 'free', scene: 'village' });
});

test('TC-T25.18: Enter trên nút đang chọn thì đi', async ({ page }) => {
  await openRoutes(page, 500);
  await page.keyboard.press('Enter');
  await expect(routes(page)).toHaveCount(0);
  expect((await view(page)).scene).toBe('lake_eco');
});

test('TC-T25.18: đóng bảng thì focus về chỗ cũ; nút Thôi đóng và không trừ Xu', async ({ page }) => {
  const save: Save = JSON.parse(fixture());
  save.location = { sceneId: 'village', unlockedLakes: ['lake_eco'] };
  await openRaw(page, JSON.stringify(save));
  // game chưa có nút nào ngoài bảng, nên đặt tạm một nút đang được chọn lúc bảng mở ra
  await click(page, 136, 164);
  await page.evaluate(() => {
    const button = Object.assign(document.createElement('button'), { id: 'before', textContent: 'x' });
    document.body.append(button);
    button.focus();
  });
  await expect(routes(page)).toBeVisible({ timeout: 15_000 });
  await routes(page).getByRole('button', { name: 'Thôi' }).click();
  await expect(routes(page)).toHaveCount(0);
  await expect(page.locator('#before')).toBeFocused();
  expect(await view(page)).toMatchObject({ scene: 'village', hud: { xu: 320 } });
});

for (const [xu, iron, blocked] of [
  [0, false, ['Thiếu 50 Xu', 'Thiếu 500 Xu', 'Phải có Cần sắt trở lên']],
  [320, true, ['Thiếu 180 Xu', 'Thiếu 4.680 Xu']],
  [9000, true, []],
  [9000, false, ['Phải có Cần sắt trở lên']],
] as const)
  test(`TC-T25.19: ${xu} Xu, ${iron ? 'có' : 'không có'} Cần sắt`, async ({ page }) => {
    await openRoutes(page, xu, iron);
    const panel = routes(page);
    const rows = panel.getByRole('listitem');
    await expect(rows).toHaveCount(3);
    await expect(rows.nth(0).getByRole('button')).toHaveCount(1);
    for (const i of [1, 2]) await expect(rows.nth(i).getByRole('button')).toHaveCount(2);
    for (const text of blocked) await expect(panel).toContainText(text);
    if (!blocked.length) await expect(panel.locator('button:disabled')).toHaveCount(0);
    const fits = await panel.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return [...el.querySelectorAll('*')].every((c) => {
        const r = c.getBoundingClientRect();
        return r.left >= box.left - 1 && r.right <= box.right + 1;
      });
    });
    expect(fits).toBe(true);
  });
