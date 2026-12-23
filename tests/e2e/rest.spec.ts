import type { Page } from '@playwright/test';
import { BAITS } from '../../src/core/data/baits.ts';
import { SCENES } from '../../src/core/data/scenes.ts';
import type { Save } from '../../src/core/save.ts';
import { expect, test } from '../setup.ts';
import { click, fixture, goTo, openRaw, ready, SAVE, saved, settled, view } from './helpers.ts';

test.describe.configure({ timeout: 60_000 });

const bag = (page: Page) => page.getByRole('dialog', { name: 'Hành trang' });
const bagButton = (page: Page) => page.getByRole('button', { name: 'Hành trang' });
const row = (page: Page, name: string) => bag(page).getByRole('listitem').filter({ hasText: name });

async function open(page: Page, scene: 'village' | 'lake_eco', change: (s: Save) => void = () => {}) {
  const save: Save = JSON.parse(fixture());
  save.location = { sceneId: scene, unlockedLakes: ['lake_eco'] };
  change(save);
  await openRaw(page, JSON.stringify(save));
}
const hide = (page: Page, hidden: boolean) =>
  page.evaluate((h) => {
    Object.defineProperty(document, 'visibilityState', { value: h ? 'hidden' : 'visible', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);

/** Màu một điểm trên người chơi, tính từ bàn chân theo cỡ nhân vật; khung canvas là 960x480. */
const colorAt = (page: Page, dx: number, dy: number) =>
  page.evaluate(([dx, dy]) => {
    const { x, y } = (window as any).__gameTest.view().player;
    const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
    const px = canvas.width / 960;
    const scale = 0.8 + 0.18 * Math.min(1, Math.max(0, (y - 110) / 120));
    return [...canvas.getContext('2d')!.getImageData(Math.round((x * 2 + dx! * scale) * px), Math.round((y * 2 + dy! * scale) * px), 1, 1).data.slice(0, 3)];
  }, [dx, dy]);
const differ = (a: number[], b: number[]) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]!), 0);

test('TC-T11.7: ngồi gốc cây thì vẽ dáng ngồi, tên và bong bóng hạ theo đầu', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 22, 12, 0));
  await open(page, 'lake_eco', (s) => (s.stats = { stamina: 20, hunger: 80 }));
  const label = (text: string) => page.evaluate((t) => (window as any).__gameTest.labels().find((l: { text: string }) => l.text === t), text);
  await click(page, 66, 212);
  await settled(page);
  const standing = await label('Bờm_9x');
  const from = (await view(page)).player.y;
  const shirt = await colorAt(page, -10, -45);
  const ground = await colorAt(page, -10, -22);
  expect(differ(shirt, ground)).toBeGreaterThan(60);
  await goTo(page, 'lake_eco', 'tree');
  expect(await view(page)).toMatchObject({ phase: 'resting', mood: { expression: 'RESTING_TREE', bubble: 'zzz' } });
  await expect.poll(() => label('zzz')).toBeTruthy();
  const sitting = await label('Bờm_9x');
  const to = (await view(page)).player.y;
  // tên gần chân hơn hẳn so với lúc đứng, dù đã trừ phần nhỏ đi vì đứng xa
  expect(to * 2 - sitting.y).toBeLessThan(from * 2 - standing.y - 15);
  // áo nằm ngay chỗ lúc đứng chỉ thấy nền đất: cả người đã hạ xuống
  const now = await colorAt(page, -10, -22);
  expect(differ(shirt, now)).toBeLessThan(differ(ground, now));
});

test('TC-T11.9 (AC-FR17.4): ẩn tab khi đang nghỉ thì không hồi', async ({ page }) => {
  // đồng hồ giả, để một phút ẩn tab không phải chờ thật
  await page.clock.install();
  const save: Save = JSON.parse(fixture());
  save.location = { sceneId: 'lake_eco', unlockedLakes: ['lake_eco'] };
  save.stats = { stamina: 0, hunger: 10 };
  await page.goto('/');
  await page.evaluate(([k, v]) => localStorage.setItem(k!, v!), [SAVE, JSON.stringify(save)]);
  await page.reload();
  await page.waitForSelector(ready);
  // dừng hẳn đồng hồ, không thì nó vẫn trôi theo giờ thật
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  const { x0, y0, x1, y1 } = SCENES.lake_eco.targets.tree!.hits[0]!;
  const tree = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
  const box = (await page.locator('#scene').boundingBox())!;
  await page.mouse.click(box.x + (tree.x / 480) * box.width, box.y + (tree.y / 240) * box.height);
  for (let i = 0; i < 100 && (await view(page)).phase !== 'resting'; i++) await page.clock.runFor(100);
  expect(await view(page)).toMatchObject({ phase: 'resting', hud: { stamina: 0, hunger: 10 } });
  await page.clock.runFor(6100);
  expect((await view(page)).hud).toMatchObject({ stamina: 4, hunger: 12 });
  await hide(page, true);
  await page.clock.fastForward(60_000);
  await hide(page, false);
  expect((await view(page)).hud).toMatchObject({ stamina: 4, hunger: 12 });
  await page.clock.runFor(3000);
  expect(await view(page)).toMatchObject({ phase: 'resting', hud: { stamina: 6, hunger: 13 } });
});

test('TC-T11.10: ở chỗ câu, hết mồi trùn thì đổi mồi cơm bằng Hành trang rồi quăng ngay', async ({ page }) => {
  await open(page, 'lake_eco', (s) => ((s.equipment.selectedBaitId = 'worm'), Object.assign(s.equipment.baits, { worm: 0, rice: 3 })));
  await click(page, 240, 143);
  await settled(page);
  await expect(page.locator('.cast')).toBeDisabled();
  await bagButton(page).click();
  await row(page, 'Mồi cơm').getByRole('button', { name: 'Dùng' }).click();
  await expect(row(page, 'Mồi cơm')).toContainText('Đang dùng');
  await page.keyboard.press('Escape');
  await expect(bag(page)).toHaveCount(0);
  // bấm chuột mở bảng thì đóng xong Space thuộc về game, không mở lại Hành trang
  await page.keyboard.press('Space');
  await expect.poll(async () => (await view(page)).phase).toBe('waiting');
  await expect(bag(page)).toHaveCount(0);
});

test('TC-T11.11: đổi sang Cần trúc trong Hành trang, F5 vẫn giữ', async ({ page }) => {
  await open(page, 'village', (s) => Object.assign(s.equipment, { equippedRodId: 'bamboo_old', rods: { bamboo_old: 12, bamboo_pro: 41 } }));
  await bagButton(page).click();
  await bag(page).getByRole('tab', { name: 'Cần câu' }).click();
  await expect(bag(page).getByRole('listitem')).toHaveCount(2);
  await row(page, 'Cần trúc').getByRole('button', { name: 'Dùng' }).click();
  await expect(page.locator('.hud').getByRole('meter', { name: 'Độ bền cần' })).toContainText('41/60');
  await page.reload();
  await page.waitForSelector(ready);
  await expect(page.locator('.hud').getByRole('meter', { name: 'Độ bền cần' })).toContainText('41/60');
});

test('TC-T11.12: đang chờ cá thì nút Hành trang mờ, lượt câu không đổi', async ({ page }) => {
  await open(page, 'lake_eco', (s) => (s.equipment.baits.worm = 5));
  await click(page, 240, 143);
  await settled(page);
  await page.keyboard.press('Space');
  await expect(bagButton(page)).toBeDisabled();
  expect(await view(page)).toMatchObject({ openPanel: null, phase: 'waiting' });
});

test('TC-T11.19: đang mở bảng thì HUD, thanh dưới và cảnh bị khóa; Esc đóng dù đã bấm ra ngoài', async ({ page }) => {
  await open(page, 'village');
  await bagButton(page).click();
  await expect(bag(page).getByRole('tab', { selected: true })).toBeFocused();
  expect(await page.evaluate(() => ['.hud', '.action-bar', '#scene'].map((s) => !!document.querySelector(s)!.closest('[inert]')))).toEqual([true, true, true]);
  const button = (await page.locator('.soft', { hasText: 'Hành trang' }).boundingBox())!;
  await page.mouse.click(button.x + 10, button.y + 10);
  expect((await view(page)).openPanel).toBe('inventory');
  await page.keyboard.press('Escape');
  await expect(bag(page)).toHaveCount(0);
  expect(await page.evaluate(() => document.querySelectorAll('[inert]').length)).toBe(0);
});

test('mở Hành trang bằng bàn phím thì đóng xong focus về đúng nút', async ({ page }) => {
  await open(page, 'village');
  await bagButton(page).focus();
  await page.keyboard.press('Enter');
  await expect(bag(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(bagButton(page)).toBeFocused();
});

test('dùng đồ ăn trong túi: gộp món giống nhau, ăn xong Enter thêm lần nữa không ăn tiếp', async ({ page }) => {
  await open(page, 'village', (s) => ((s.foodBag = ['bread', 'water', 'bread']), (s.stats = { stamina: 40, hunger: 30 })));
  await bagButton(page).click();
  await bag(page).getByRole('tab', { name: 'Đồ ăn' }).click();
  await expect(bag(page).getByRole('listitem')).toHaveCount(2);
  await expect(row(page, 'Bánh mì')).toContainText('×2');
  await row(page, 'Bánh mì').getByRole('button', { name: 'Ăn' }).focus();
  await page.keyboard.press('Enter');
  await expect(bag(page)).toBeFocused();
  await page.keyboard.press('Enter');
  expect(await saved(page)).toMatchObject({ foodBag: ['water', 'bread'], stats: { stamina: 50, hunger: 65 } });
});

test('Hành trang rỗng: mỗi mục nói cần làm gì', async ({ page }) => {
  await open(page, 'village', (s) => ((s.foodBag = []), (s.basket = [])));
  await bagButton(page).click();
  await bag(page).getByRole('tab', { name: 'Đồ ăn' }).click();
  await expect(bag(page)).toContainText('Chưa có món nào');
  await bag(page).getByRole('tab', { name: 'Giỏ cá' }).click();
  await expect(bag(page)).toContainText('Giỏ đang trống');
});

test('Giỏ cá hiện tên, hạng, cân nặng và giá của từng con', async ({ page }) => {
  await open(page, 'village', (s) => (s.basket = [{ speciesId: 'ca_chep', weight: 1.25, value: 30 }]));
  await bagButton(page).click();
  await bag(page).getByRole('tab', { name: 'Giỏ cá' }).click();
  await expect(bag(page).getByRole('listitem')).toHaveCount(1);
  await expect(bag(page).getByRole('listitem')).toContainText('1,25 kg');
  await expect(bag(page).getByRole('listitem')).toContainText('30 Xu');
});

test('TC-T11.15 (AC-FR14.5): hết mồi cơm thì nút Quăng câu gợi ý xin mồi cơm', async ({ page }) => {
  await open(page, 'lake_eco', (s) => ((s.equipment.selectedBaitId = 'rice'), (s.equipment.baits.rice = 0)));
  await click(page, 240, 143);
  await settled(page);
  await expect(page.locator('.cast')).toBeDisabled();
  await expect(page.locator('.cast')).toContainText('xin mồi cơm ở Lão Ngư');
});

test('đổi mồi đã hết thì dòng đó mất, Enter thêm lần nữa không chọn nhầm mồi khác', async ({ page }) => {
  await open(page, 'village', (s) => ((s.equipment.selectedBaitId = 'worm'), (s.equipment.baits = { rice: 3, worm: 0, shrimp: 2, vip_bait: 1 })));
  await bagButton(page).click();
  const button = bag(page).getByRole('listitem').filter({ hasText: BAITS.find((b) => b.id === 'shrimp')!.name }).getByRole('button', { name: 'Dùng' });
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(bag(page).getByRole('listitem')).toHaveCount(3);
  await page.keyboard.press('Enter');
  expect((await view(page)).hud.baitId).toBe('shrimp');
});

test('đang nghỉ mà xem Giỏ cá thì chỉ số hồi không kéo danh sách về đầu', async ({ page }) => {
  await open(page, 'lake_eco', (s) => ((s.stats = { stamina: 0, hunger: 0 }), (s.basket = Array(20).fill({ speciesId: 'ca_chep', weight: 1.25, value: 30 }))));
  await goTo(page, 'lake_eco', 'tree');
  await bagButton(page).click();
  await bag(page).getByRole('tab', { name: 'Giỏ cá' }).click();
  const body = bag(page).locator('.panel-body');
  await body.evaluate((el) => (el.scrollTop = 400));
  const before = (await view(page)).hud.stamina;
  await expect.poll(async () => (await view(page)).hud.stamina, { timeout: 8000 }).toBeGreaterThan(before);
  await page.waitForTimeout(100);
  expect(await body.evaluate((el) => el.scrollTop)).toBe(400);
});
