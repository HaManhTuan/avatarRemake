import type { Page } from '@playwright/test';
import type { Save } from '../../src/core/save.ts';
import { expect, test } from '../setup.ts';
import { click, fixture, openRaw, settled, view } from './helpers.ts';

async function open(page: Page, change: (s: Save) => void) {
  const save: Save = JSON.parse(fixture());
  save.location = { sceneId: 'lake_eco', unlockedLakes: ['lake_eco'] };
  save.equipment.selectedBaitId = 'rice';
  change(save);
  await openRaw(page, JSON.stringify(save));
}
const hud = (page: Page) => page.locator('.hud');
const meter = (page: Page, name: string) => hud(page).getByRole('meter', { name });

test('TC-T9.1 (AC-FR28.1): HUD hiện đủ chỉ số, quăng câu thì mồi còn 9 ngay', async ({ page }) => {
  await open(page, (s) => ((s.currency.xu = 500), (s.equipment.baits.rice = 10)));
  for (const text of ['Hồ Sinh Thái', '500', 'Mồi cơm ×10', '4/20']) await expect(hud(page)).toContainText(text);
  await expect(meter(page, 'Thể lực')).toHaveAttribute('aria-valuenow', '64');
  await expect(meter(page, 'Độ no')).toHaveAttribute('aria-valuenow', '71');
  await expect(meter(page, 'Độ bền cần')).toHaveAttribute('aria-valuenow', '41');
  await expect(meter(page, 'Độ bền cần')).toHaveAttribute('aria-valuemax', '60');
  await click(page, 240, 143);
  await settled(page);
  await page.keyboard.press('Space');
  await expect(hud(page)).toContainText('Mồi cơm ×9');
  expect((await view(page)).hud.baitCount).toBe(9);
});

test('TC-T9.2 (AC-FR28.2): thể lực 24 thì cảnh báo; 100 vẫn trong khoảng', async ({ page }) => {
  await open(page, (s) => (s.stats = { stamina: 24, hunger: 100 }));
  await expect(meter(page, 'Thể lực')).toHaveAttribute('data-low', 'true');
  await expect(meter(page, 'Thể lực')).toContainText('24 !');
  await expect(meter(page, 'Độ no')).toHaveAttribute('data-low', 'false');
  await expect(meter(page, 'Độ no')).toHaveAttribute('aria-valuenow', '100');
  expect((await hud(page).boundingBox())!.height).toBeGreaterThan(0);
});

test('TC-T9.2 (AC-FR28.2): thể lực 0 vẫn hiện 0 và cảnh báo', async ({ page }) => {
  await open(page, (s) => (s.stats = { stamina: 0, hunger: 0 }));
  for (const name of ['Thể lực', 'Độ no']) {
    await expect(meter(page, name)).toHaveAttribute('aria-valuenow', '0');
    await expect(meter(page, name)).toContainText('0 !');
  }
});

test('chưa có nhân vật thì thanh trên để trống', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html[data-boot="ready"]')).toHaveCount(1);
  await expect(hud(page).getByRole('meter')).toHaveCount(0);
});
