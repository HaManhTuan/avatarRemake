// Giao diện trên game thật: cỡ chữ, chữ tràn, các mục đè nhau, cảnh báo, chạy dưới CSP.
import type { Locator, Page } from '@playwright/test';
import type { Save } from '../../src/core/save.ts';
import { CSP, expect, test } from '../setup.ts';
import { click, goTo, lakeSave, openRaw, ready, settled, view } from './helpers.ts';

test.describe.configure({ timeout: 60_000 });

/** Số lớn nhất và nhỏ nhất có thể gặp cùng lúc. */
const extreme = (s: Save) => {
  s.currency.xu = 9_128_560;
  s.stats = { stamina: 0, hunger: 100 };
  s.equipment = { equippedRodId: 'vip_rod', rods: { bamboo_old: 0, bamboo_pro: 1, iron_rod: 3, vip_rod: 214 }, selectedBaitId: 'vip_bait', baits: { rice: 1, worm: 999, shrimp: 999, vip_bait: 999 } };
  s.basket = Array(20).fill({ speciesId: 'ca_rong', weight: 9.35, value: 1540 });
  s.foodBag = ['bread', 'water', 'milk_tea', 'combo_lunch', 'energy_drink', 'bread', 'water', 'milk_tea', 'combo_lunch', 'energy_drink'];
};

const badText = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    const frame = document.querySelector('.frame')!;
    const edge = frame.getBoundingClientRect();
    // khung có thể đang phóng to; cỡ chữ trong CSS tính trước khi phóng
    for (const el of frame.querySelectorAll<HTMLElement>('*')) {
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
      if (!own || el.closest('.sr-only') || !el.checkVisibility({ visibilityProperty: true })) continue;
      const box = el.getBoundingClientRect();
      const label = `${el.className}: ${el.textContent}`;
      const scroller = el.closest('.panel-body');
      const within = scroller?.getBoundingClientRect();
      if (parseFloat(getComputedStyle(el).fontSize) < 12) out.push(`nhỏ ${label}`);
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') out.push(`tràn ${label}`);
      if (box.left < edge.left - 1 || box.right > edge.right + 1) out.push(`ngoài khung ${label}`);
      // trong danh sách cuộn thì chỉ kiểm chiều ngang
      if (within ? box.left < within.left - 1 || box.right > within.right + 1 : box.top < edge.top - 1 || box.bottom > edge.bottom + 1) out.push(`ngoài khung ${label}`);
    }
    return out;
  });
const noOverlap = async (parent: Locator) => {
  const boxes = (await Promise.all((await parent.locator(':scope > *:visible').all()).map((c) => c.boundingBox()))).filter((b) => b !== null);
  boxes.sort((a, b) => a.x - b.x);
  for (let i = 1; i < boxes.length; i++) expect(boxes[i - 1]!.x + boxes[i - 1]!.width).toBeLessThanOrEqual(boxes[i]!.x + 0.5);
};

test('NFR7: chữ từ 12px, không tràn, không đè nhau ở mọi bảng với số lớn nhất', async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 580 });
  await openRaw(page, lakeSave(extreme));
  const check = async (what: string) => expect(await badText(page), what).toEqual([]);
  await check('hồ');
  expect((await page.locator('.hud').boundingBox())!.height).toBe(44);
  expect((await page.locator('.action-bar').boundingBox())!.height).toBe(56);
  await noOverlap(page.locator('.hud'));
  await noOverlap(page.locator('.action-bar'));
  for (const nav of await page.locator('.soft-group').all()) await noOverlap(nav);

  await page.getByRole('button', { name: 'Hành trang' }).click();
  for (const name of ['Mồi câu', 'Cần câu', 'Đồ ăn', 'Giỏ cá']) {
    await page.getByRole('tab', { name }).click();
    await check(`Hành trang, ${name}`);
  }
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Nhiệm vụ' }).click();
  await expect(page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' })).toBeVisible();
  await check('Nhiệm vụ');
  await page.keyboard.press('Escape');
  for (const [row, title] of [['Đổi bộ đồ', 'Đổi bộ đồ'], ['Hướng dẫn', 'Hướng dẫn 1/4'], ['Thống kê', 'Thống kê'], ['Chơi lại từ đầu', 'Chơi lại từ đầu?']] as const) {
    await page.getByRole('button', { name: 'Menu' }).click();
    await check('Menu');
    await page.getByRole('dialog').getByRole('listitem').filter({ hasText: row }).getByRole('button').click();
    await expect(page.getByRole('dialog', { name: title, exact: true })).toBeVisible();
    await check(title);
    await page.keyboard.press('Escape');
  }
  for (const id of ['food_shop', 'fish_shop', 'rod_shop'] as const) {
    await goTo(page, 'lake_eco', id);
    await expect(page.getByRole('dialog')).toBeVisible();
    await check(id);
    await page.keyboard.press('Escape');
  }
});

test('QTE nói rõ phím đang chờ, số lần sai còn lại, cảnh báo bị chậm và có 4 nút mũi tên', async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 580 });
  await openRaw(page, lakeSave((s) => (s.stats = { stamina: 20, hunger: 60 })));
  const low = page.locator('.hud').getByRole('meter', { name: 'Thể lực' });
  await expect(low).toHaveAttribute('data-low', 'true');
  await expect(low).toContainText('!');
  await expect(page.locator('.hud').getByRole('meter', { name: 'Độ no' })).toHaveAttribute('data-low', 'false');
  await click(page, 240, 143);
  await settled(page);
  await page.keyboard.press('Space');
  await expect.poll(async () => (await view(page)).phase, { timeout: 15_000 }).toBe('bite');
  await page.keyboard.press('Space');
  const qte = page.locator('.qte');
  await expect(qte.locator('.qte-key[aria-current="step"]')).toHaveCount(1);
  await expect(qte.getByText('Bạn đang đói/mệt – thao tác lên/xuống bị chậm!')).toBeVisible();
  for (const name of ['Trái', 'Lên', 'Xuống', 'Phải']) await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
  expect(await badText(page)).toEqual([]);
  // bấm sai một lần: trái khi phím cần bấm không phải trái
  const { qte: q } = await view(page);
  await page.keyboard.press(q.keys[0] === 'left' ? 'ArrowRight' : 'ArrowLeft');
  await expect(qte.getByText('Còn 2 lần sai')).toBeVisible();
});

test('chạy được dưới CSP chỉ cho cùng tên miền', async ({ page }) => {
  await openRaw(page, lakeSave((s) => (s.stats = { stamina: 20, hunger: 60 })));
  await page.route('**/', async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': CSP } });
  });
  const [response] = await Promise.all([page.waitForResponse((r) => r.url() === page.url()), page.reload()]);
  expect(response.headers()['content-security-policy']).toBe(CSP);
  await page.waitForSelector(ready);
  // thanh chỉ số đặt chiều rộng bằng script, là chỗ dễ bị CSP chặn nhất
  const track = page.locator('.hud').getByRole('meter', { name: 'Thể lực' }).locator('.meter-track');
  const fill = (await track.locator('.meter-fill').boundingBox())!.width;
  expect(fill / (await track.boundingBox())!.width).toBeCloseTo(0.2, 1);
  await page.getByRole('button', { name: 'Hành trang' }).click();
  await expect(page.getByRole('dialog', { name: 'Hành trang' })).toBeVisible();
});
