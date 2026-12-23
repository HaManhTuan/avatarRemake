import type { Page } from '@playwright/test';
import type { Save } from '../../src/core/save.ts';
import { expect, test } from '../setup.ts';
import { click, lakeSave, openRaw, saved, settled, today, view, winTurn } from './helpers.ts';

test.describe.configure({ timeout: 60_000 });

const lake = (change: (s: Save) => void = () => {}) => lakeSave((s) => ((s.telemetry = { days: {}, lastInputAt: 0, sessionDay: '' }), change(s)));
const panel = (page: Page) => page.getByRole('dialog', { name: 'Thống kê' });
async function openStats(page: Page) {
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('dialog', { name: 'Menu' }).getByRole('listitem').filter({ hasText: 'Thống kê' }).getByRole('button').click();
  await expect(panel(page)).toBeVisible();
}
const played = async (page: Page) => (await saved(page)).telemetry.days[today()]!;
const days: Save['telemetry']['days'] = {
  '2026-12-01': { sessions: 2, activeSeconds: 1800, casts: 9 },
  '2026-12-02': { sessions: 1, activeSeconds: 1200, casts: 9 },
  '2026-12-03': { sessions: 1, activeSeconds: 1320, casts: 9 },
};

for (const [how, leave] of [
  ['ẩn tab', () => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }],
  ['đóng trang', () => void window.dispatchEvent(new Event('pagehide'))],
] as const)
  test(`TC-T19.6: chơi 10 giây rồi ${how} thì 10 giây đó đã được lưu`, async ({ page }) => {
    await openRaw(page, lake());
    await click(page, 240, 143);
    await page.waitForTimeout(10_000);
    expect((await played(page)).activeSeconds).toBeLessThan(9);
    await page.evaluate(leave);
    expect((await played(page)).activeSeconds).toBeGreaterThanOrEqual(9.5);
    expect(await played(page)).toMatchObject({ sessions: 1 });
  });

test('TC-T19.7: sau một lượt thắng thì thấy kỷ lục của ván và phiên bản build', async ({ page }) => {
  await openRaw(page, lake((s) => (s.records = { totalCaught: 0, totalMissed: 0, heaviestFishKg: 0 })));
  await click(page, 240, 143);
  await settled(page);
  await winTurn(page);
  await expect.poll(async () => (await view(page)).phase).toBe('free');
  await openStats(page);
  const { heaviestFishKg } = (await view(page)).stats;
  expect(heaviestFishKg).toBeGreaterThan(0);
  await expect(panel(page).locator('.records')).toContainText('Cá đã câu1');
  await expect(panel(page).locator('.records')).toContainText(`${heaviestFishKg.toLocaleString('vi-VN')} kg`);
  await expect(panel(page)).toContainText(/Bản ([0-9a-f]{7} )?\d{4}-\d\d-\d\d/);
});

test('TC-T19.1 (AC-FR25.1): sao chép ra chữ có 4 phiên, 18 phút, 3 ngày, không có tên nhân vật', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text: string) => void ((window as any).copied = text) } }));
  // vẫn trong phiên cũ, để thao tác của test không mở thêm phiên
  await openRaw(page, lake((s) => (s.telemetry = { days, lastInputAt: Date.now(), sessionDay: '2026-12-03' })));
  await openStats(page);
  await panel(page).getByRole('button', { name: 'Sao chép thống kê' }).click();
  await expect(panel(page).getByRole('button', { name: 'Đã chép, dán vào tin nhắn nhé' })).toBeVisible();
  const text: string = await page.evaluate(() => (window as any).copied);
  expect(text).toContain('14 ngày đầu từ 01/12/2026: 4 phiên, trung bình 18');
  expect(text).toContain('chơi 3 ngày');
  expect(text).toContain('Tất cả: 4 phiên, trung bình 18 phút mỗi phiên, chơi 3 ngày');
  expect(text).not.toContain((await view(page)).player.name);
});

test('TC-T19.9: trình duyệt từ chối sao chép thì hiện khung chữ đã bôi đen', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('bị chặn')) } }));
  await openRaw(page, lake((s) => (s.telemetry.days = days)));
  await openStats(page);
  await panel(page).getByRole('button', { name: 'Sao chép thống kê' }).click();
  const text = panel(page).locator('textarea');
  await expect(text).toBeFocused();
  const [value, picked] = await text.evaluate((t: HTMLTextAreaElement) => [t.value, t.value.slice(t.selectionStart, t.selectionEnd)]);
  expect(value).toContain('Thống kê Khu Câu Cá');
  expect(picked).toBe(value);
});

test.describe('lỗi khi bấm chuột', () => {
  test.use({ allowErrors: true });
  test('TC-T19.10: màn báo lỗi có phiên bản build, bản lưu còn nguyên', async ({ page }) => {
    await openRaw(page, lake());
    await page.evaluate(() => document.querySelector('#scene')!.addEventListener('click', () => { throw new Error('thử'); }));
    await page.locator('#scene').click({ position: { x: 500, y: 300 } });
    await expect(page.getByRole('alertdialog', { name: 'Game gặp lỗi' })).toContainText(/Bản ([0-9a-f]{7} )?\d{4}-/);
    expect((await saved(page)).currency.xu).toBe(320);
  });
});
