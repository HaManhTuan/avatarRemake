import type { Page } from '@playwright/test';
import type { Quest } from '../../src/core/save.ts';
import { expect, test } from '../setup.ts';
import { click, lakeSave, openRaw, ready, saved, settled, today, view } from './helpers.ts';

test.describe.configure({ timeout: 60_000 });

const lost = (page: Page) => page.getByRole('alertdialog', { name: 'Game đang mở ở tab khác' });
const confirm = (page: Page) => page.getByRole('dialog', { name: 'Chơi lại từ đầu?' });
async function openTab(from: Page) {
  const tab = await from.context().newPage();
  await tab.goto('/');
  await tab.waitForSelector(ready);
  return tab;
}

test('TC-T14.1, TC-T14.2 (AC-FR21.1, AC-FR21.2): tab sau chơi được, tab trước dừng và không ghi', async ({ page: a }) => {
  await openRaw(a, lakeSave((s) => (s.foodBag = ['bread'])));
  const b = await openTab(a);
  expect(await view(b)).toMatchObject({ scene: 'lake_eco', hud: { xu: 320 } });
  await expect(lost(a)).toBeVisible();
  await b.getByRole('button', { name: 'Hành trang' }).click();
  await b.getByRole('tab', { name: 'Đồ ăn' }).click();
  await b.getByRole('button', { name: 'Ăn' }).click();
  await expect.poll(async () => (await saved(b)).foodBag).toEqual([]);
  await expect(lost(a).getByRole('button', { name: 'Chơi ở tab này' })).toBeFocused();
  // tab cũ không bấm được gì phía sau, và lúc đóng cũng không ghi đè
  await a.locator('#scene').click({ position: { x: 100, y: 400 }, force: true });
  await a.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  expect((await saved(b)).foodBag).toEqual([]);
  await lost(a).getByRole('button', { name: 'Chơi ở tab này' }).click();
  await expect(lost(b)).toBeVisible();
  await expect(lost(a)).toHaveCount(0);
  expect((await view(a)).bag).toEqual([]);
});

test('TC-T14.3 (AC-FR21.3): đang QTE thì mở tab khác, quay lại chỉ mất một mồi', async ({ page: a }) => {
  await openRaw(a, lakeSave());
  await click(a, 240, 143);
  await settled(a);
  await a.keyboard.press('Space');
  await expect.poll(async () => (await view(a)).phase, { timeout: 15_000 }).toBe('bite');
  await a.keyboard.press('Space');
  await expect.poll(async () => (await view(a)).phase).toBe('qte');
  const b = await openTab(a);
  await expect(lost(a)).toBeVisible();
  await b.close();
  await a.reload();
  await a.waitForSelector(ready);
  expect(await view(a)).toMatchObject({ phase: 'free', hud: { baitId: 'worm', baitCount: 2, durability: 41, stamina: 64, basketCount: 4 } });
});

const items: Quest[] = [
  { type: 'catch_any', target: 10, progress: 10, rewarded: true },
  { type: 'catch_at_lake', target: 5, progress: 3, rewarded: false, lakeId: 'lake_moon' },
  { type: 'catch_rare', target: 1, progress: 0, rewarded: false },
];
const days = { '2026-12-20': { sessions: 2, activeSeconds: 900, casts: 12 } };
const rich = () =>
  lakeSave((s) => {
    s.currency.xu = 9000;
    s.location.unlockedLakes.push('lake_moon');
    s.quests = { date: today(), items, bonusPaid: false };
    s.telemetry.days = days;
  });
async function askReset(page: Page) {
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('dialog', { name: 'Menu' }).getByRole('button', { name: 'Chơi lại từ đầu' }).click();
  await expect(confirm(page)).toBeVisible();
}

test('TC-T14.4, TC-T14.6, TC-T14.7: chơi lại, F5 giữa chừng vẫn ở màn tạo nhân vật, phần giữ lại còn nguyên', async ({ page }) => {
  await openRaw(page, rich());
  await askReset(page);
  await confirm(page).getByRole('button', { name: 'Chơi lại từ đầu' }).click();
  await expect(page.getByLabel('Tên nhân vật')).toBeFocused();
  await expect(page.locator('.hud')).toHaveCount(0);
  await page.reload();
  await page.getByLabel('Tên nhân vật').fill('Bống');
  await page.getByRole('button', { name: 'Bắt đầu' }).click();
  await expect(page.locator('.hud')).toContainText('500');
  const save = await saved(page);
  expect(save).toMatchObject({ currency: { xu: 500 }, records: { totalCaught: 0, heaviestFishKg: 0 }, quests: { items: [{ rewarded: true }, { lakeId: 'lake_eco', progress: 3 }, {}] } });
  expect(save.telemetry.days).toMatchObject(days);
});

test('TC-T14.5, TC-T14.11: nút Thôi được chọn sẵn, lỡ bấm Space hay Enter không xóa gì', async ({ page }) => {
  await openRaw(page, rich());
  for (const key of ['Space', 'Enter']) {
    await askReset(page);
    await expect(confirm(page).getByRole('button', { name: 'Thôi' })).toBeFocused();
    await page.keyboard.press(key);
    await expect(confirm(page)).toHaveCount(0);
    expect(await view(page)).toMatchObject({ phase: 'free', hud: { xu: 9000 } });
  }
  expect((await saved(page)).currency.xu).toBe(9000);
});

test('hết chỗ lưu thì không chơi lại được, báo rõ và ván còn nguyên', async ({ page }) => {
  await openRaw(page, rich());
  await page.evaluate(() => (Storage.prototype.setItem = () => { throw new DOMException('hết chỗ', 'QuotaExceededError'); }));
  // món vừa ăn không ghi được, nên ván đang chơi mới hơn bản trên đĩa
  const { bag } = await view(page);
  await page.getByRole('button', { name: 'Hành trang' }).click();
  await page.getByRole('tab', { name: 'Đồ ăn' }).click();
  await page.getByRole('button', { name: 'Ăn' }).first().click();
  await page.keyboard.press('Escape');
  await askReset(page);
  await confirm(page).getByRole('button', { name: 'Chơi lại từ đầu' }).click();
  await expect(page.locator('.toast')).toContainText('Ván này vẫn còn nguyên');
  expect(await view(page)).toMatchObject({ openPanel: 'reset', hud: { xu: 9000 }, bag: bag.slice(1) });
});
