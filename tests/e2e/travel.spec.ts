import type { Page } from '@playwright/test';
import type { Save } from '../../src/core/save.ts';
import { expect, test } from '../setup.ts';
import { click, fixture, goTo, openRaw, saved, settled, view } from './helpers.ts';

const gate = (page: Page, id: 'eco' | 'deep' | 'moon') => goTo(page, 'village', `gate_lake_${id}`);
const home = (page: Page) => goTo(page, 'lake_eco', 'gate_village');
const pay = (page: Page, option: string) => page.getByRole('listitem').filter({ hasText: option }).getByRole('button').click();

async function open(page: Page, change: (s: Save) => void) {
  const save: Save = JSON.parse(fixture());
  save.location = { sceneId: 'village', unlockedLakes: ['lake_eco'] };
  change(save);
  await openRaw(page, JSON.stringify(save));
}

test('TC-T5.1, TC-T5.2: cửa hàng chỉ mở khi đã tới; đổi hướng giữa đường thì không mở', async ({ page }) => {
  await open(page, (s) => (s.location.sceneId = 'lake_eco'));
  await click(page, 240, 143);
  await settled(page);
  expect((await view(page)).player).toMatchObject({ x: 240, y: 143 });
  await click(page, 340, 210);
  const shop = page.getByRole('dialog', { name: 'Thương Lái' });
  expect((await view(page)).phase).toBe('walking');
  await expect(shop).toHaveCount(0);
  await expect(shop).toBeVisible({ timeout: 8000 });
  await shop.getByRole('button', { name: 'Đóng' }).click();
  await expect(shop).toHaveCount(0);

  await click(page, 424, 90);
  await click(page, 300, 224 - 36);
  await settled(page);
  expect(await view(page)).toMatchObject({ phase: 'free', openPanel: null });
});

test('TC-T5.3: click giữa mặt nước thì đứng ở bờ gần nhất', async ({ page }) => {
  await open(page, (s) => (s.location.sceneId = 'lake_eco'));
  await click(page, 110, 110);
  await settled(page);
  expect((await view(page)).player).toMatchObject({ x: 88, y: 110 });
});

test('TC-T5.4: trả 50 Xu sang Hồ Hoàng Hôn, về làng rồi vào lại thì hỏi phí tiếp', async ({ page }) => {
  await open(page, (s) => (s.currency.xu = 500));
  await gate(page, 'deep');
  const dialog = page.getByRole('dialog', { name: 'Cổng Hồ Hoàng Hôn' });
  await expect(dialog).toContainText('Cần trúc');
  await pay(page, 'Vào một lần');
  await expect(dialog).toHaveCount(0);
  expect(await view(page)).toMatchObject({ scene: 'lake_deep', hud: { xu: 450 } });
  expect(await saved(page)).toMatchObject({ location: { sceneId: 'lake_deep' }, currency: { xu: 450 } });
  await home(page);
  expect((await view(page)).scene).toBe('village');
  await gate(page, 'deep');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Thôi' }).click();
  await expect(dialog).toHaveCount(0);
  expect(await view(page)).toMatchObject({ phase: 'free', scene: 'village', hud: { xu: 450 } });
});

test('TC-T5.5: mở mãi rồi thì vào thẳng', async ({ page }) => {
  await open(page, (s) => (s.currency.xu = 600));
  await gate(page, 'deep');
  await pay(page, 'Mở mãi');
  await home(page);
  await gate(page, 'deep');
  expect(await view(page)).toMatchObject({ scene: 'lake_deep', openPanel: null, hud: { xu: 100 } });
});

test('TC-T5.6: thiếu Xu thì nút mờ và ghi còn thiếu 20 Xu', async ({ page }) => {
  await open(page, (s) => (s.currency.xu = 30));
  await gate(page, 'deep');
  const once = page.getByRole('listitem').filter({ hasText: 'Vào một lần' });
  await expect(once.getByRole('button')).toBeDisabled();
  await expect(once).toContainText('Thiếu 20 Xu');
  expect(await view(page)).toMatchObject({ scene: 'village', hud: { xu: 30 } });
});

test('TC-T5.7: chưa có Cần sắt thì Hồ Nguyệt Quang báo cần Cần sắt trở lên', async ({ page }) => {
  await open(page, (s) => (s.currency.xu = 9000));
  await gate(page, 'moon');
  for (const option of ['Vào một lần', 'Mở mãi']) {
    const row = page.getByRole('listitem').filter({ hasText: option });
    await expect(row.getByRole('button')).toBeDisabled();
    await expect(row).toContainText('Phải có Cần sắt trở lên');
  }
  expect(await view(page)).toMatchObject({ scene: 'village', hud: { xu: 9000 } });
});

test('TC-T5.8: Hồ Nguyệt Quang trả 150 Xu, về làng rồi mở mãi', async ({ page }) => {
  await open(page, (s) => ((s.currency.xu = 5200), (s.equipment.rods.iron_rod = 100)));
  await gate(page, 'moon');
  await pay(page, 'Vào một lần');
  expect((await view(page)).hud.xu).toBe(5050);
  await home(page);
  await gate(page, 'moon');
  await pay(page, 'Mở mãi');
  await home(page);
  await gate(page, 'moon');
  expect(await view(page)).toMatchObject({ scene: 'lake_moon', openPanel: null, hud: { xu: 50 } });
});
