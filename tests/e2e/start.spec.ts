import type { Page } from '@playwright/test';
import { expect, test } from '../setup.ts';
import { KEYS } from '../../src/platform/saveStore.ts';
import { click, lakeSave, openRaw, ready, saved, settled, view } from './helpers.ts';

const guide = (page: Page) => page.getByRole('dialog', { name: /^Hướng dẫn/ });
const form = (page: Page) => page.getByRole('dialog', { name: 'Tạo nhân vật' });

test('TC-T4.1: nhập tên, chọn Nam và bộ đồ 1 thì vào làng với đồ khởi đầu', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Tên nhân vật').fill('Bờm_9x');
  await page.getByText('Nam', { exact: true }).click();
  await page.getByText('Bộ 1').click();
  await page.getByRole('button', { name: 'Bắt đầu' }).click();
  await expect(form(page)).toHaveCount(0);
  await expect(guide(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect.poll(async () => (await view(page)).phase).toBe('free');
  expect(await view(page)).toMatchObject({ scene: 'village', hud: { xu: 500, stamina: 100, hunger: 100, durability: 30, baitCount: 10 } });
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
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([KEYS.owner]);
  await page.reload();
  await expect(form(page)).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([KEYS.owner]);
});

/** Tạo Bống, Nữ, bộ đồ 2. */
async function create(page: Page) {
  await page.goto('/');
  await page.getByLabel('Tên nhân vật').fill('Bống');
  await page.getByText('Nữ', { exact: true }).click();
  await page.getByText('Bộ 2').click();
  await page.getByRole('button', { name: 'Bắt đầu' }).click();
  await expect(guide(page)).toBeVisible();
}

test('TC-T20.1 (AC-FR2.1): xem hết hướng dẫn, bảng cuối đưa ra bến xe đi Hồ Sinh Thái; tải lại không tự hiện', async ({ page }) => {
  await create(page);
  // Space chuyển trang, không quăng câu và không bỏ sót trang nào
  for (const n of [1, 2, 3]) {
    await expect(page.getByRole('dialog', { name: `Hướng dẫn ${n}/4` })).toBeVisible();
    await page.keyboard.press('Space');
  }
  await expect(guide(page)).toContainText('Bến xe');
  await expect(guide(page)).toContainText('Hồ Sinh Thái');
  await guide(page).getByRole('button', { name: 'Trước' }).click();
  await expect(page.getByRole('dialog', { name: 'Hướng dẫn 3/4' })).toBeVisible();
  await guide(page).getByRole('button', { name: 'Tiếp' }).click();
  await guide(page).getByRole('button', { name: 'Ra bến xe' }).click();
  await expect(page.getByRole('dialog').getByRole('listitem').filter({ hasText: 'Hồ Sinh Thái' })).toBeVisible({ timeout: 10_000 });
  await page.reload();
  await page.waitForSelector(ready);
  await expect(page.locator('.hud')).toBeVisible();
  await page.waitForTimeout(300);
  await expect(guide(page)).toHaveCount(0);
});

test('TC-T20.2 (AC-FR2.2): bỏ qua thì đóng ngay, không đổi gì; nút "?" mở lại được', async ({ page }) => {
  await create(page);
  await guide(page).getByRole('button', { name: 'Bỏ qua' }).click();
  await expect(guide(page)).toHaveCount(0);
  expect(await view(page)).toMatchObject({ phase: 'free', hud: { xu: 500, baitCount: 10 }, settings: { guideSeen: true } });
  await page.locator('.hud').getByRole('button', { name: 'Hướng dẫn' }).click();
  await expect(page.getByRole('dialog', { name: 'Hướng dẫn 1/4' })).toBeVisible();
});

const face = (page: Page) => page.locator('.hud').getByRole('button', { name: 'Đổi bộ đồ' });

test('TC-T15.1 (AC-FR23.1): Nam bộ 1 đổi sang Nữ bộ 2: hình đổi ngay, Xu không đổi, F5 vẫn giữ', async ({ page }) => {
  await openRaw(page, lakeSave((s) => (s.profile = { name: 'Bờm_9x', gender: 'male', outfitId: 'male1' })));
  const { xu } = (await view(page)).hud;
  const icon = () => face(page).locator('canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const before = await icon();
  await face(page).click();
  const panel = page.getByRole('dialog', { name: 'Đổi bộ đồ' });
  await panel.getByRole('button', { name: 'Nữ' }).click();
  await panel.getByRole('button', { name: 'Bộ 2' }).click();
  await expect(panel.getByRole('button', { name: 'Bộ 2' })).toHaveAttribute('aria-pressed', 'true');
  await expect(panel.getByRole('img', { name: 'Nữ, bộ đồ 2' })).toBeVisible();
  expect(await icon()).not.toBe(before);
  await page.reload();
  await page.waitForSelector(ready);
  expect(await view(page)).toMatchObject({ player: { gender: 'female', outfitId: 'female2' }, hud: { xu } });
});

test('TC-T15.2 (AC-FR23.2): đang chờ cá thì nhân vật ở góc và nút "?" không bấm được', async ({ page }) => {
  await openRaw(page, lakeSave());
  await click(page, 240, 143);
  await settled(page);
  await page.keyboard.press('Space');
  await expect.poll(async () => (await view(page)).phase).toBe('waiting');
  await expect(face(page)).toBeDisabled();
  await expect(page.locator('.hud').getByRole('button', { name: 'Hướng dẫn' })).toBeDisabled();
  await face(page).click({ force: true });
  expect((await view(page)).openPanel).toBeNull();
});
