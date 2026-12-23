import type { Locator, Page } from '@playwright/test';
import type { Save } from '../../src/core/save.ts';
import { expect, test } from '../setup.ts';
import { agree, asking, click, clickTarget, FISH, fixture, goTo, openRaw, overflowing, ready, saved, settled, view, winTurn } from './helpers.ts';

test.describe.configure({ timeout: 60_000 });

const NAMES = { village: 'Tiệm Câu', lake_eco: 'Lão Ngư' } as const;
type Place = keyof typeof NAMES;
const shop = (page: Page, at: Place) => page.getByRole('dialog', { name: NAMES[at] });
const row = (page: Page, at: Place, name: string) => shop(page, at).getByRole('listitem').filter({ hasText: name });
const tab = (page: Page, at: Place, name: string) => shop(page, at).getByRole('tab', { name });

/** "Thôi" được chọn sẵn, nên phải Tab sang nút đồng ý rồi mới Enter. */
async function agreeByKey(page: Page) {
  await expect(asking(page).getByRole('button', { name: 'Thôi' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(asking(page)).toHaveCount(0);
}

async function enter(page: Page, at: Place, change: (s: Save) => void) {
  const save: Save = JSON.parse(fixture());
  save.location = { sceneId: at, unlockedLakes: ['lake_eco'] };
  save.equipment = { equippedRodId: 'bamboo_old', rods: { bamboo_old: 30 }, selectedBaitId: 'rice', baits: { rice: 10, worm: 2, shrimp: 0, vip_bait: 0 } };
  change(save);
  await openRaw(page, JSON.stringify(save));
  await goTo(page, at, 'rod_shop');
  await expect(shop(page, at)).toBeVisible();
}

test('TC-T10.1: mua Cần trúc ở Lão Ngư rồi chọn dùng', async ({ page }) => {
  await enter(page, 'lake_eco', (s) => (s.currency.xu = 600));
  const rod = row(page, 'lake_eco', 'Cần trúc');
  await rod.getByRole('button', { name: 'Mua 500 Xu' }).click();
  await agree(page);
  await rod.getByRole('button', { name: 'Dùng' }).click();
  await expect(rod).toContainText('Đang dùng');
  await expect(rod.getByRole('button', { name: /Mua/ })).toHaveCount(0);
  expect(await view(page)).toMatchObject({ hud: { xu: 100, durability: 60, maxDurability: 60 } });
  expect(await saved(page)).toMatchObject({ currency: { xu: 100 }, equipment: { equippedRodId: 'bamboo_pro', rods: { bamboo_pro: 60 } } });
});

for (const [id, at] of [['TC-T10.2', 'lake_eco'], ['TC-T10.13', 'village']] as const)
  test(`${id}: thiếu 1 Xu thì nút mua mờ và ghi rõ (${NAMES[at]})`, async ({ page }) => {
    await enter(page, at, (s) => (s.currency.xu = 499));
    const rod = row(page, at, 'Cần trúc');
    await expect(rod.getByRole('button', { name: 'Mua 500 Xu' })).toBeDisabled();
    await expect(rod).toContainText('Thiếu 1 Xu');
    await expect(row(page, at, 'Cần tre').getByRole('button', { name: /Mua/ })).toHaveCount(0);
    expect((await view(page)).hud.xu).toBe(499);
  });

test('TC-T10.12: tới Tiệm Câu mới mở cửa; hàng và giá giống hệt Lão Ngư', async ({ page }) => {
  const texts = async (at: Place) => {
    const out: string[][] = [];
    for (const name of ['Cần câu', 'Sửa cần', 'Mồi câu']) {
      await tab(page, at, name).click();
      await expect(tab(page, at, name)).toHaveAttribute('aria-selected', 'true');
      out.push(await shop(page, at).getByRole('listitem').allTextContents());
    }
    return out;
  };
  await enter(page, 'lake_eco', (s) => (s.currency.xu = 600));
  const lake = await texts('lake_eco');
  expect(lake.map((t) => t.length)).toEqual([5, 1, 4]);

  await page.keyboard.press('Escape');
  // hồ này đi và về đều miễn phí
  await goTo(page, 'lake_eco', 'bus_stop');
  await clickTarget(page, 'village', 'rod_shop');
  expect((await view(page)).phase).toBe('walking');
  await expect(shop(page, 'village')).toHaveCount(0);
  await expect(shop(page, 'village')).toBeVisible({ timeout: 15_000 });
  expect(await texts('village')).toEqual(lake);
  await tab(page, 'village', 'Cần câu').click();
  await row(page, 'village', 'Cần trúc').getByRole('button', { name: 'Mua 500 Xu' }).click();
  await agree(page);
  expect(await view(page)).toMatchObject({ hud: { xu: 100 }, gear: { rods: { bamboo_pro: 60 } } });
});

test('TC-T10.14: hết sạch thì sửa miễn phí và xin mồi cơm ở Tiệm Câu', async ({ page }) => {
  await enter(page, 'village', (s) => ((s.currency.xu = 0), (s.equipment.rods.bamboo_old = 0), (s.equipment.baits.rice = 0)));
  await tab(page, 'village', 'Sửa cần').click();
  await row(page, 'village', 'Cần tre').getByRole('button', { name: 'Sửa miễn phí 10 điểm' }).click();
  await expect(row(page, 'village', 'Cần tre')).toContainText('Bền 10/30');
  await tab(page, 'village', 'Mồi câu').click();
  const rice = row(page, 'village', 'Mồi cơm');
  await rice.getByRole('button', { name: 'Xin 5 mồi' }).click();
  await expect(rice).toContainText('Còn 5');
  await expect(rice.getByRole('button', { name: 'Xin 5 mồi' })).toBeDisabled();
  expect(await saved(page)).toMatchObject({ currency: { xu: 0 }, equipment: { rods: { bamboo_old: 10 }, baits: { rice: 5 } } });
});

test('vừa mở cửa hàng mà lỡ bấm Space thì không mua gì', async ({ page }) => {
  await enter(page, 'village', (s) => (s.currency.xu = 9000));
  await expect(tab(page, 'village', 'Cần câu')).toBeFocused();
  for (const key of ['Space', 'Enter']) await page.keyboard.press(key);
  expect(await view(page)).toMatchObject({ openPanel: 'rod_shop', hud: { xu: 9000 }, gear: { rods: { bamboo_old: 30 } } });
});

test('chỉ dùng bàn phím: đổi mục, chọn mồi, mua; Enter thêm lần nữa không mua nhầm món khác', async ({ page }) => {
  await enter(page, 'village', (s) => (s.currency.xu = 50));
  await tab(page, 'village', 'Mồi câu').focus();
  await page.keyboard.press('Enter');
  // đổi mục xong focus vẫn ở đúng mục vừa chọn
  await expect(tab(page, 'village', 'Mồi câu')).toBeFocused();
  const worm = row(page, 'village', 'Mồi trùn');
  await worm.getByRole('button', { name: 'Dùng' }).focus();
  await page.keyboard.press('Enter');
  await expect(worm).toContainText('Đang dùng');
  await page.keyboard.press('Enter');
  expect(await view(page)).toMatchObject({ hud: { xu: 50, baitId: 'worm', baitCount: 2 } });
  await worm.getByRole('button', { name: 'Mua 5 mồi 50 Xu' }).focus();
  await page.keyboard.press('Enter');
  await agreeByKey(page);
  await expect(worm).toContainText('Còn 7');
  // hết Xu nên nút vừa bấm mờ đi; focus về bảng chứ không nhảy sang nút khác
  await expect(shop(page, 'village')).toBeFocused();
  await page.keyboard.press('Enter');
  expect(await view(page)).toMatchObject({ hud: { xu: 0, baitId: 'worm', baitCount: 7 } });
  await page.keyboard.press('Escape');
  await expect(shop(page, 'village')).toHaveCount(0);
});

for (const [what, rods] of [
  ['chỉ có Cần tre, mọi nút mua đều mờ', { bamboo_old: 1 }],
  ['có đủ 5 cần, mọi nút sửa đều mờ', { bamboo_old: 1, bamboo_pro: 0, iron_rod: 0, carbon_rod: 0, vip_rod: 0 }],
] as const)
  test(`chữ trong ba mục không tràn, không bị cắt: ${what}`, async ({ page }) => {
    await enter(page, 'village', (s) => {
      s.currency.xu = 0;
      s.equipment.rods = { ...rods };
    });
    await expect(shop(page, 'village').getByRole('button', { name: /Mua/ })).toHaveCount(5 - Object.keys(rods).length);
    for (const name of ['Cần câu', 'Sửa cần', 'Mồi câu']) {
      await tab(page, 'village', name).click();
      const bad = await overflowing(shop(page, 'village'));
      expect(bad, name).toEqual([]);
    }
  });

const stall = (page: Page) => page.getByRole('dialog', { name: 'Cô Hàng Rong' });
const food = (page: Page, name: string) => stall(page).getByRole('listitem').filter({ hasText: name });

async function enterStall(page: Page, change: (s: Save) => void) {
  const save: Save = JSON.parse(fixture());
  save.location = { sceneId: 'lake_eco', unlockedLakes: ['lake_eco'] };
  save.foodBag = [];
  change(save);
  await openRaw(page, JSON.stringify(save));
  await goTo(page, 'lake_eco', 'food_shop');
  await expect(stall(page)).toBeVisible();
}

test('TC-T11.1, TC-T11.16: mua Bánh mì cất túi, rồi mua Trà sữa dùng ngay', async ({ page }) => {
  await enterStall(page, (s) => ((s.currency.xu = 140), (s.stats = { stamina: 60, hunger: 90 })));
  await food(page, 'Bánh mì').getByRole('button', { name: 'Cất túi' }).click();
  await agree(page);
  await expect(stall(page)).toContainText('Túi 1/10');
  expect(await view(page)).toMatchObject({ hud: { xu: 100, stamina: 60, hunger: 90 }, bag: ['bread'] });
  await food(page, 'Trà sữa').getByRole('button', { name: 'Dùng ngay' }).click();
  await agree(page);
  await expect(stall(page)).toContainText('Bạn có 15 Xu');
  expect(await saved(page)).toMatchObject({ currency: { xu: 15 }, stats: { stamina: 100, hunger: 100 }, foodBag: ['bread'] });
});

test('TC-T11.2 (AC-FR15.2): túi đủ 10 món thì mọi nút Cất túi mờ, Dùng ngay vẫn bấm được', async ({ page }) => {
  await enterStall(page, (s) => ((s.currency.xu = 500), (s.foodBag = Array(10).fill('bread'))));
  const water = food(page, 'Nước lọc');
  await expect(water.getByRole('button', { name: 'Cất túi' })).toBeDisabled();
  await expect(water).toContainText('Túi đầy');
  await expect(water.getByRole('button', { name: 'Dùng ngay' })).toBeEnabled();
});

test('TC-T11.14: vừa mở Hàng Rong thì bấm Space không mua gì', async ({ page }) => {
  await enterStall(page, (s) => (s.currency.xu = 500));
  await page.keyboard.press('Space');
  expect(await view(page)).toMatchObject({ hud: { xu: 500 }, bag: [] });
});

test('chữ ở Hàng Rong không tràn khi thiếu Xu', async ({ page }) => {
  await enterStall(page, (s) => (s.currency.xu = 0));
  await expect(food(page, 'Nước lọc')).toContainText('Thiếu 25 Xu');
  expect(await overflowing(stall(page))).toEqual([]);
});

const market = (page: Page) => page.getByRole('dialog', { name: 'Thương Lái' });

async function atLake(page: Page, change: (s: Save) => void) {
  const save: Save = JSON.parse(fixture());
  save.location = { sceneId: 'lake_eco', unlockedLakes: ['lake_eco'] };
  save.currency.xu = 100;
  change(save);
  await openRaw(page, JSON.stringify(save));
}

test('TC-T12.4 (AC-FR29.1), TC-T12.1: đang trên cầu, bấm nút Thương Lái thì đi tới rồi mới mở; bán Cá rô được 42 Xu', async ({ page }) => {
  await atLake(page, (s) => (s.basket = [...FISH]));
  await click(page, 240, 143);
  await settled(page);
  await page.getByRole('button', { name: 'Thương Lái' }).click();
  await expect.poll(async () => (await view(page)).phase).toBe('walking');
  await expect(market(page)).toHaveCount(0);
  await expect(market(page)).toBeVisible({ timeout: 15_000 });
  await market(page).getByRole('listitem').filter({ hasText: 'Cá rô' }).getByRole('button', { name: 'Bán 42 Xu' }).click();
  await agree(page);
  await expect(market(page).getByRole('listitem')).toHaveCount(2);
  expect(await saved(page)).toMatchObject({ currency: { xu: 142 }, basket: FISH.slice(1) });
});

test('TC-T12.2, TC-T12.3: bán tất cả được 552 Xu, rồi giỏ rỗng thì nút bán mờ', async ({ page }) => {
  await atLake(page, (s) => (s.basket = [...FISH]));
  await goTo(page, 'lake_eco', 'fish_shop');
  await expect(market(page)).toContainText('3 con, tất cả 552 Xu');
  await market(page).getByRole('button', { name: 'Bán tất cả' }).click();
  await agree(page);
  await expect(market(page)).toContainText('Giỏ chưa có cá');
  await expect(market(page).getByRole('button', { name: 'Bán tất cả' })).toBeDisabled();
  await expect(market(page).getByRole('listitem')).toHaveCount(0);
  expect(await saved(page)).toMatchObject({ currency: { xu: 652 }, basket: [] });
});

test('TC-T12.9: lỡ bấm Space không bán gì; bán bằng Enter thì focus sang con kế tiếp, hết thì về bảng', async ({ page }) => {
  await atLake(page, (s) => (s.basket = [...FISH]));
  await goTo(page, 'lake_eco', 'fish_shop');
  await page.keyboard.press('Space');
  expect((await view(page)).basket).toHaveLength(3);
  // nút chọn sẵn là Đóng, nên Space vừa đóng bảng: mở lại
  await goTo(page, 'lake_eco', 'fish_shop');
  await market(page).getByRole('button', { name: 'Bán 42 Xu' }).focus();
  await page.keyboard.press('Enter');
  await agreeByKey(page);
  await expect(market(page).getByRole('button', { name: 'Bán 60 Xu' })).toBeFocused();
  await page.keyboard.press('Enter');
  await agreeByKey(page);
  await expect(market(page).getByRole('button', { name: 'Bán 450 Xu' })).toBeFocused();
  await page.keyboard.press('Enter');
  await agreeByKey(page);
  await expect(market(page)).toBeFocused();
  expect(await view(page)).toMatchObject({ hud: { xu: 652 }, basket: [] });
});

test('TC-T12.5 (AC-FR29.2): ở phố nút đầu là Tiệm Câu, hai nút kia mờ', async ({ page }) => {
  await atLake(page, (s) => (s.location.sceneId = 'village'));
  for (const name of ['Hàng Rong', 'Thương Lái']) await expect(page.getByRole('button', { name })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Lão Ngư' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Tiệm Câu' }).click();
  await expect(shop(page, 'village')).toBeVisible({ timeout: 15_000 });
});

test('TC-T12.7 (AC-FR19.1): trả phí vào Hồ Mũi Đá, câu, bán, mua đồ ăn rồi F5 thì mọi thứ giữ nguyên', async ({ page }) => {
  await atLake(page, (s) => ((s.location.sceneId = 'village'), (s.currency.xu = 500), (s.basket = s.basket.slice(0, 1)), (s.foodBag = [])));
  await goTo(page, 'village', 'bus_stop');
  await page.getByRole('listitem').filter({ hasText: 'Hồ Mũi Đá' }).getByRole('button', { name: /Đi một lượt/ }).click();
  await agree(page);
  await click(page, 240, 110);
  await settled(page);
  await expect.poll(async () => (await view(page)).scene).toBe('lake_deep');
  await winTurn(page);
  await expect.poll(async () => (await view(page)).basket.length).toBe(2);
  await expect.poll(async () => (await view(page)).phase).toBe('free');
  await page.getByRole('button', { name: 'Thương Lái' }).click();
  await market(page).getByRole('button', { name: /^Bán \d/ }).first().click({ timeout: 15_000 });
  await agree(page);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Hàng Rong' }).click();
  await food(page, 'Nước lọc').getByRole('button', { name: 'Cất túi' }).click({ timeout: 15_000 });
  await agree(page);
  await page.keyboard.press('Escape');
  const before = await saved(page);
  expect(before).toMatchObject({ location: { sceneId: 'lake_deep' }, foodBag: ['water'], basket: [{}] });
  expect(before.basket).toHaveLength(1);
  await page.reload();
  await page.waitForSelector(ready);
  // giờ chơi vẫn chạy tiếp, mọi thứ khác giữ nguyên
  expect({ ...(await saved(page)), telemetry: null }).toEqual({ ...before, telemetry: null });
  expect(await view(page)).toMatchObject({ scene: 'lake_deep', hud: { xu: before.currency.xu, stamina: before.stats.stamina }, bag: ['water'] });
});

test('TC-T17.2: câu được Cá rô thì thông báo, Hành trang và Thương Lái hiện cùng một hình', async ({ page }) => {
  // hạt giống này cho Cá rô ở lượt đầu
  await atLake(page, (s) => ((s.basket = []), (s.equipment.selectedBaitId = 'rice')));
  await page.goto('/?seed=2');
  await page.waitForSelector(ready);
  await click(page, 240, 143);
  await settled(page);
  await winTurn(page);
  const picture = (where: Locator) => where.locator('canvas[data-fish="ca_ro"]').evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const notice = await picture(page.locator('.catch'));
  await expect.poll(async () => (await view(page)).phase).toBe('free');
  await page.getByRole('button', { name: 'Hành trang' }).click();
  await page.getByRole('tab', { name: 'Giỏ cá' }).click();
  expect(await picture(page.getByRole('dialog', { name: 'Hành trang' }))).toBe(notice);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Thương Lái' }).click();
  await expect(market(page)).toBeVisible({ timeout: 15_000 });
  expect(await picture(market(page))).toBe(notice);
});
