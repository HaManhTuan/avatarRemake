import type { Page } from '@playwright/test';
import { expect, test } from '../setup.ts';
import { click, clickTarget, lakeSave, openRaw, ready, saved, settled, ticketSave, view, winTurn } from './helpers.ts';

test.describe.configure({ timeout: 60_000 });

const dialog = (page: Page) => page.getByRole('dialog');
/** Đi bằng Tab tới một nút, như người không dùng chuột. */
async function tabTo(page: Page, name: string) {
  for (let i = 0; i < 40; i++) {
    if (await page.evaluate((n) => document.activeElement !== document.body && (document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent ?? '').includes(n), name)) return;
    await page.keyboard.press('Tab');
  }
  throw new Error(`Tab mãi không tới nút "${name}"`);
}
/** Đúng bảng `title` vừa mở, có nút được chọn; Tab hai chiều không ra ngoài; Esc thì đóng. */
async function checkPanel(page: Page, title: string | RegExp) {
  const panel = page.getByRole('dialog', { name: title });
  await expect(panel, String(title)).toBeVisible();
  const focus = () => panel.evaluate((el) => (el.contains(document.activeElement) ? document.activeElement!.tagName : 'ngoài'));
  expect(await focus(), String(title)).toBe('BUTTON');
  // trọn một vòng và thêm một bước, theo số nút thật của bảng
  const stops = await panel.locator('button:not([disabled])').count();
  for (const key of ['Tab', 'Shift+Tab'])
    for (let i = 0; i <= stops; i++) {
      await page.keyboard.press(key);
      expect(await focus(), `${title}, ${key} ${i}`).not.toBe('ngoài');
    }
  await page.keyboard.press('Escape');
  await expect(dialog(page), String(title)).toHaveCount(0);
}

test('TC-T23.4 (NFR7): chỉ dùng bàn phím: chơi trọn một lượt rồi mở, đóng bảng từ HUD và thanh dưới', async ({ page }) => {
  await openRaw(page, lakeSave((s) => ((s.basket = []), (s.equipment.selectedBaitId = 'rice'))));
  await click(page, 240, 143);
  await settled(page);
  await winTurn(page);
  await expect.poll(async () => (await view(page)).basket.length).toBe(1);
  await expect.poll(async () => (await view(page)).phase).toBe('free');
  for (const [name, title] of [['Hành trang', 'Hành trang'], ['Nhiệm vụ', 'Nhiệm vụ hôm nay'], ['Đổi bộ đồ', 'Đổi bộ đồ'], ['Menu', 'Menu']] as const) {
    await tabTo(page, name);
    await page.keyboard.press('Enter');
    await checkPanel(page, title);
    await expect(page.getByRole('button', { name }).first(), 'đóng bảng thì focus về nút đã mở').toBeFocused();
  }
});

test('TC-T23.4 (NFR7): chỉ dùng bàn phím: tới từng người bán bằng nút nhanh, mở và đóng bảng', async ({ page }) => {
  await openRaw(page, lakeSave());
  for (const name of ['Lão Ngư', 'Hàng Rong', 'Thương Lái']) {
    await tabTo(page, name);
    await page.keyboard.press('Enter');
    await settled(page);
    await checkPanel(page, new RegExp(name));
  }
});

test('TC-T23.4 (NFR7): chỉ dùng bàn phím: các bảng mở từ Menu và bảng hỏi về phố', async ({ page }) => {
  await openRaw(page, ticketSave());
  for (const [name, title] of [['Đổi bộ đồ', 'Đổi bộ đồ'], ['Hướng dẫn', /^Hướng dẫn/], ['Thống kê', 'Thống kê'], ['Chơi lại từ đầu', 'Chơi lại từ đầu?']] as const) {
    await tabTo(page, 'Menu');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
    const row = page.getByRole('listitem').filter({ hasText: name }).getByRole('button');
    for (let i = 0; i < 14 && !(await row.evaluate((b) => b === document.activeElement)); i++) await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Menu' })).toHaveCount(0);
    await checkPanel(page, title);
  }
  await clickTarget(page, 'lake_deep', 'bus_stop');
  await settled(page);
  await checkPanel(page, 'Về phố?');
});

test('TC-T23.4: màn tạo nhân vật là bắt buộc, Esc không đóng', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector(ready);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Tạo nhân vật' })).toBeVisible();
  await expect(page.getByLabel('Tên nhân vật')).toBeFocused();
});

test('TC-T23.5: click nút trên HUD rồi bấm Space thì nút không bị bấm lại', async ({ page }) => {
  await openRaw(page, lakeSave((s) => (s.equipment.selectedBaitId = 'rice')));
  await click(page, 240, 143);
  await settled(page);
  for (const name of ['Hướng dẫn', 'Đổi bộ đồ']) {
    await page.locator('.hud').getByRole('button', { name }).click();
    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toHaveCount(0);
  }
  await page.keyboard.press('Space');
  await expect.poll(async () => (await view(page)).phase).toBe('waiting');
  await expect(dialog(page)).toHaveCount(0);
});

test('TC-T23.5: gõ tên có chữ W, A, S, D và dấu cách thì chữ vào ô tên', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector(ready);
  await page.keyboard.type('Wasd wW');
  await expect(page.getByLabel('Tên nhân vật')).toHaveValue('Wasd wW');
});

test('TC-T23.8 (BR17): tắt tiếng, chơi, chơi lại từ đầu: vẫn tắt tiếng, thống kê còn nguyên, hướng dẫn hiện lại', async ({ page }) => {
  await openRaw(page, lakeSave((s) => ((s.equipment.selectedBaitId = 'rice'), (s.settings = { muted: false, guideSeen: true }), (s.telemetry = { days: { '2026-12-01': { sessions: 2, activeSeconds: 600, casts: 5 } }, lastInputAt: Date.now(), sessionDay: '2026-12-01' }))));
  await page.getByRole('button', { name: 'Tắt tiếng' }).click();
  await click(page, 240, 143);
  await settled(page);
  await winTurn(page);
  await expect.poll(async () => (await view(page)).phase).toBe('free');
  const before = (await view(page)).stats.summary.all;
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('dialog', { name: 'Menu' }).getByRole('button', { name: 'Chơi lại từ đầu' }).click();
  await page.getByRole('dialog', { name: 'Chơi lại từ đầu?' }).getByRole('button', { name: 'Chơi lại từ đầu' }).click();
  await page.getByLabel('Tên nhân vật').fill('Bống');
  await page.getByRole('button', { name: 'Bắt đầu' }).click();
  await expect(page.getByRole('dialog', { name: /^Hướng dẫn/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Bật tiếng', includeHidden: true })).toHaveCount(1);
  expect((await saved(page)).settings.muted).toBe(true);
  const { sessions, playDays } = (await view(page)).stats.summary.all;
  expect({ sessions, playDays }).toEqual({ sessions: before.sessions, playDays: before.playDays });
});
