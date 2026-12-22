import type { Locator } from '@playwright/test';
import { expect, test } from '../setup.ts';

// Trang mẫu giao diện, chỉ có trong bản build test. Dữ liệu mẫu, chưa nối luật game.
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 700 });
  await page.goto('/ui-preview.html');
  await page.waitForSelector('body[data-ready]');
});

test('NFR7: mọi chữ từ 12px, không chữ nào bị cắt hay tràn khung', async ({ page }) => {
  const bad = await page.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>('.frame *')) {
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
      if (!own || el.matches('.sr-only') || !el.getClientRects().length) continue;
      const box = el.getBoundingClientRect();
      const frame = el.closest('.frame')!.getBoundingClientRect();
      const label = `${el.className}: ${el.textContent}`;
      if (parseFloat(getComputedStyle(el).fontSize) < 12) out.push(`nhỏ ${label}`);
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') out.push(`tràn ${label}`);
      if (box.left < frame.left || box.right > frame.right || box.top < frame.top || box.bottom > frame.bottom) out.push(`ngoài khung ${label}`);
    }
    return out;
  });
  expect(bad).toEqual([]);
});

const noOverlap = async (parent: Locator) => {
  const boxes = await Promise.all((await parent.locator(':scope > *:visible').all()).map((c) => c.boundingBox()));
  boxes.sort((a, b) => a!.x - b!.x);
  for (let i = 1; i < boxes.length; i++) expect(boxes[i - 1]!.x + boxes[i - 1]!.width).toBeLessThanOrEqual(boxes[i]!.x + 0.5);
};

test('HUD cao 44, thanh dưới cao 56, các mục không đè nhau kể cả với số lớn nhất', async ({ page }) => {
  for (const f of await page.locator('.frame').all()) {
    expect((await f.locator('.hud').boundingBox())!.height).toBe(44);
    expect((await f.locator('.action-bar').boundingBox())!.height).toBe(56);
    await noOverlap(f.locator('.hud'));
    await noOverlap(f.locator('.action-bar'));
  }
});

test('chỉ số dưới 25 đổi sang cảnh báo bằng cả màu và dấu, giá trị bị chặn trong 0–100', async ({ page }) => {
  const stamina = page.locator('#lake').getByRole('meter', { name: 'Thể lực' });
  await expect(stamina).toHaveAttribute('data-low', 'false');
  const low = page.locator('#qte').getByRole('meter', { name: 'Thể lực' });
  await expect(low).toHaveAttribute('data-low', 'true');
  await expect(low).toContainText('!');
  await expect(page.locator('#shop').getByRole('meter', { name: 'Độ no' })).toHaveAttribute('aria-valuenow', '100');
  await expect(page.locator('#result').getByRole('meter', { name: 'Thể lực' })).toHaveAttribute('aria-valuenow', '0');
});

test('QTE nói rõ phím đang chờ, số lần sai còn lại và có 4 nút mũi tên', async ({ page }) => {
  const f = page.locator('#qte');
  await expect(f.locator('.qte-key[aria-current="step"]')).toHaveCount(1);
  await expect(f.locator('.qte-key[data-state="done"]')).toHaveCount(2);
  await expect(f.getByText('Còn 2 lần sai')).toBeVisible();
  await expect(f.getByText('Bạn đang đói/mệt – thao tác lên/xuống bị chậm!')).toBeVisible();
  for (const name of ['Trái', 'Lên', 'Xuống', 'Phải']) await expect(f.getByRole('button', { name, exact: true })).toBeVisible();
});

test('không mua được thì nút mờ và ghi đúng lý do', async ({ page }) => {
  const f = page.locator('#shop');
  const row = f.getByRole('listitem').filter({ hasText: 'Cần sắt' });
  await expect(row.getByRole('button')).toBeDisabled();
  await expect(row).toContainText('Thiếu 1.760 Xu');
  await expect(f.getByRole('listitem').filter({ hasText: 'Cần trúc' })).toContainText('Đang dùng');
});

test('chạy được dưới CSP chỉ cho cùng tên miền', async ({ page }) => {
  await page.route('**/ui-preview.html', async (route) => {
    const res = await route.fetch();
    // bỏ <style> riêng của trang mẫu; game thật không có
    const body = (await res.text()).replace(/<style>[\s\S]*?<\/style>/, '');
    await route.fulfill({ response: res, body, headers: { ...res.headers(), 'content-security-policy': "default-src 'self'; img-src 'self' data:" } });
  });
  await page.reload();
  await page.waitForSelector('body[data-ready]');
  const track = page.locator('#qte').getByRole('meter', { name: 'Thể lực' }).locator('.meter-track');
  const fill = (await track.locator('.meter-fill').boundingBox())!.width;
  expect(fill / (await track.boundingBox())!.width).toBeCloseTo(0.2, 1);
});
