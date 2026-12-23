import type { Page } from '@playwright/test';
import type { Save } from '../../src/core/save.ts';
import { expect, test } from '../setup.ts';
import { agree, arrivedByBus, click, clickTarget, fixture, goTo, openRaw, ready, saved, settled, view } from './helpers.ts';

// đi bộ 82 đơn vị mỗi giây, một số ca đi nhiều chuyến
test.describe.configure({ timeout: 60_000 });

const town = (page: Page) => goTo(page, 'village', 'bus_stop');
const home = (page: Page) => goTo(page, 'lake_eco', 'bus_stop');
const routes = (page: Page) => page.getByRole('dialog', { name: 'Bến xe buýt' });
const row = (page: Page, lake: string) => routes(page).getByRole('listitem').filter({ hasText: lake });
/** Bấm nút đi; vé có phí thì đồng ý luôn ở bảng hỏi lại. */
async function take(page: Page, lake: string, button: string) {
  await row(page, lake).getByRole('button', { name: button }).click();
  if (button.endsWith('Xu')) await agree(page);
}

/** Click trên khung đã phóng làm tròn theo điểm ảnh màn hình, nên cho lệch dưới 1 đơn vị. */
async function standsAt(page: Page, x: number, y: number) {
  const { player } = await view(page);
  expect(Math.hypot(player.x - x, player.y - y)).toBeLessThan(1);
}

async function open(page: Page, change: (s: Save) => void) {
  const save: Save = JSON.parse(fixture());
  save.location = { sceneId: 'village', unlockedLakes: ['lake_eco'] };
  change(save);
  await openRaw(page, JSON.stringify(save));
}

test('TC-T25.1, TC-T25.2: cửa hàng chỉ mở khi đã tới; đổi hướng giữa đường thì không mở', async ({ page }) => {
  await open(page, (s) => (s.location.sceneId = 'lake_eco'));
  await click(page, 240, 143);
  await settled(page);
  await standsAt(page, 240, 143);
  await clickTarget(page, 'lake_eco', 'fish_shop');
  const shop = page.getByRole('dialog', { name: 'Thương Lái' });
  expect((await view(page)).phase).toBe('walking');
  await expect(shop).toHaveCount(0);
  await expect(shop).toBeVisible({ timeout: 15_000 });
  await shop.getByRole('button', { name: 'Đóng' }).click();
  await expect(shop).toHaveCount(0);

  await clickTarget(page, 'lake_eco', 'rod_shop');
  await click(page, 300, 224 - 36);
  await settled(page);
  expect(await view(page)).toMatchObject({ phase: 'free', openPanel: null });
});

test('TC-T25.3: click giữa mặt nước thì đứng ở bờ gần nhất', async ({ page }) => {
  await open(page, (s) => (s.location.sceneId = 'lake_eco'));
  await click(page, 110, 110);
  await settled(page);
  await standsAt(page, 88, 110);
});

test('TC-T25.4, TC-T25.16: trả 50 Xu sang Hồ Mũi Đá, tải lại không mất thêm, về phố rồi hỏi phí tiếp', async ({ page }) => {
  await open(page, (s) => (s.currency.xu = 500));
  await town(page);
  await take(page, 'Hồ Mũi Đá', 'Đi một lượt 50 Xu');
  await expect(routes(page)).toHaveCount(0);
  expect(await view(page)).toMatchObject({ scene: 'lake_deep', hud: { xu: 450 } });
  expect(await saved(page)).toMatchObject({ location: { sceneId: 'lake_deep' }, currency: { xu: 450 } });
  await page.reload();
  await page.waitForSelector(ready);
  expect(await view(page)).toMatchObject({ scene: 'lake_deep', hud: { xu: 450 } });
  await goTo(page, 'lake_deep', 'bus_stop');
  await page.getByRole('dialog', { name: 'Về phố?' }).getByRole('button', { name: 'Về phố' }).click();
  await town(page);
  await expect(row(page, 'Hồ Mũi Đá').getByRole('button', { name: 'Đi một lượt 50 Xu' })).toBeEnabled();
});

test('TC-T25.5, TC-T25.17: mở mãi thì vào thẳng, về không hỏi', async ({ page }) => {
  await open(page, (s) => (s.currency.xu = 600));
  await town(page);
  await take(page, 'Hồ Mũi Đá', 'Mở mãi 500 Xu');
  await goTo(page, 'lake_deep', 'bus_stop');
  expect(await view(page)).toMatchObject({ scene: 'village', openPanel: null });
  await town(page);
  await take(page, 'Hồ Mũi Đá', 'Đi');
  expect(await view(page)).toMatchObject({ scene: 'lake_deep', hud: { xu: 100 } });
});

test('TC-T25.17: dùng vé lượt, chọn ở lại thì vẫn ở hồ', async ({ page }) => {
  await open(page, (s) => (s.location.sceneId = 'lake_deep'));
  await goTo(page, 'lake_deep', 'bus_stop');
  const ask = page.getByRole('dialog', { name: 'Về phố?' });
  await ask.getByRole('button', { name: 'Ở lại' }).click();
  await expect(ask).toHaveCount(0);
  expect(await view(page)).toMatchObject({ scene: 'lake_deep', phase: 'free' });
});

test('TC-T25.6: thiếu Xu thì nút mờ và ghi còn thiếu 20 Xu', async ({ page }) => {
  await open(page, (s) => (s.currency.xu = 30));
  await town(page);
  await expect(row(page, 'Hồ Mũi Đá').getByRole('button', { name: 'Đi một lượt 50 Xu' })).toBeDisabled();
  await expect(row(page, 'Hồ Mũi Đá')).toContainText('Thiếu 20 Xu');
  expect(await view(page)).toMatchObject({ scene: 'village', hud: { xu: 30 } });
});

test('TC-T25.7: chưa có Cần sắt thì Hồ Tròn báo cần Cần sắt trở lên', async ({ page }) => {
  await open(page, (s) => (s.currency.xu = 9000));
  await town(page);
  const moon = row(page, 'Hồ Tròn');
  for (const button of await moon.getByRole('button').all()) await expect(button).toBeDisabled();
  await expect(moon).toContainText('Phải có Cần sắt trở lên');
  expect(await view(page)).toMatchObject({ scene: 'village', hud: { xu: 9000 } });
});

test('TC-T25.8: Hồ Tròn trả 150 Xu, về phố rồi mở mãi', async ({ page }) => {
  await open(page, (s) => ((s.currency.xu = 5200), (s.equipment.rods.iron_rod = 100)));
  await town(page);
  await take(page, 'Hồ Tròn', 'Đi một lượt 150 Xu');
  expect((await view(page)).hud.xu).toBe(5050);
  await goTo(page, 'lake_moon', 'bus_stop');
  await page.getByRole('button', { name: 'Về phố' }).click();
  await town(page);
  await take(page, 'Hồ Tròn', 'Mở mãi 5.000 Xu');
  await goTo(page, 'lake_moon', 'bus_stop');
  await town(page);
  await take(page, 'Hồ Tròn', 'Đi');
  expect(await view(page)).toMatchObject({ scene: 'lake_moon', openPanel: null, hud: { xu: 50 } });
});

test('TC-T25.9: Hồ Sinh Thái đi và về đều không mất Xu', async ({ page }) => {
  await open(page, (s) => (s.currency.xu = 500));
  await town(page);
  await expect(routes(page).getByRole('listitem')).toHaveCount(3);
  await take(page, 'Hồ Sinh Thái', 'Đi');
  await home(page);
  expect(await view(page)).toMatchObject({ scene: 'village', openPanel: null, hud: { xu: 500 } });
});

test('TC-T26.4: xe đang chạy thì click và phím không có tác dụng, xong chuyến thì mở khóa', async ({ page }) => {
  await open(page, (s) => (s.currency.xu = 500));
  await town(page);
  await take(page, 'Hồ Mũi Đá', 'Đi một lượt 50 Xu');
  await expect(page.locator('html[data-ride]')).toHaveCount(1);
  await expect(page.locator('#frame')).toHaveAttribute('inert', '');
  await expect(routes(page)).toHaveCount(0);
  const before = await view(page);
  expect(before).toMatchObject({ scene: 'lake_deep', hud: { xu: 450 } });
  const box = (await page.locator('#scene').boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.2, box.y + box.height * 0.9);
  for (const key of ['Space', 'Enter', 'Escape', 'Tab']) await page.keyboard.press(key);
  expect(await view(page)).toMatchObject({ phase: 'free', player: { x: before.player.x, y: before.player.y } });
  await arrivedByBus(page);
  await expect(page.locator('#frame')).not.toHaveAttribute('inert', '');
});

test('TC-T26.3: trả vé rồi F5 khi xe đang chạy thì đã ở hồ, chỉ mất phí một lần', async ({ page }) => {
  await open(page, (s) => (s.currency.xu = 500));
  await town(page);
  await take(page, 'Hồ Mũi Đá', 'Đi một lượt 50 Xu');
  await expect(page.locator('html[data-ride]')).toHaveCount(1);
  await page.reload();
  await page.waitForSelector(ready);
  await expect(page.locator('html[data-ride]')).toHaveCount(0);
  expect(await view(page)).toMatchObject({ scene: 'lake_deep', hud: { xu: 450 } });
});
