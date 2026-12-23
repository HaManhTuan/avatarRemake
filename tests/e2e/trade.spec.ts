import type { Page } from '@playwright/test';
import type { Save } from '../../src/core/save.ts';
import type { TargetId } from '../../src/core/types.ts';
import { SCENES } from '../../src/core/data/scenes.ts';
import { expect, test } from '../setup.ts';
import { agree, arrivedByBus, asking, click, FISH, goTo, lakeSave, openRaw, saved, settled, view } from './helpers.ts';

// đi bộ 82 đơn vị mỗi giây, một số ca đi nhiều chuyến
test.describe.configure({ timeout: 60_000 });

const GEAR: Save['equipment'] = { equippedRodId: 'bamboo_old', rods: { bamboo_old: 30, iron_rod: 80 }, selectedBaitId: 'rice', baits: { rice: 0, worm: 2, shrimp: 0, vip_bait: 0 } };

/** 1.000 Xu, giỏ 3 con giá 552 Xu, Cần sắt thiếu 20 điểm. */
async function enter(page: Page, at: 'village' | 'lake_eco', shop: TargetId, tab?: string, change: (s: Save) => void = () => {}) {
  await openRaw(page, lakeSave((s) => {
    s.location.sceneId = at;
    s.currency.xu = 1000;
    s.stats = { stamina: 60, hunger: 90 };
    s.equipment = structuredClone(GEAR);
    s.basket = [...FISH];
    s.foodBag = [];
    change(s);
  }));
  await goTo(page, at, shop);
  if (tab) await page.getByRole('tab', { name: tab }).click();
}
const button = (page: Page, row: string | null, name: string | RegExp) => (row ? page.getByRole('listitem').filter({ hasText: row }) : page).getByRole('button', { name });
/** Phần của bản lưu mà mua bán có thể đổi. */
const goods = async (page: Page) => {
  const { currency, stats, equipment, foodBag, basket, location } = await saved(page);
  return { currency, stats, equipment, foodBag, basket, location };
};

interface Case {
  what: string;
  at?: 'village';
  shop: TargetId;
  tab?: string;
  row: string | null;
  press: string;
  ask: string;
  /** Dòng giá, và số Xu sau khi đồng ý. */
  price: string;
  left: number;
  after: object;
}
const CASES: Case[] = [
  { what: 'mua cần', shop: 'rod_shop', row: 'Cần trúc', press: 'Mua 500 Xu', ask: 'Mua Cần trúc?', price: 'Giá500 Xu', left: 500, after: { equipment: { rods: { bamboo_pro: 60 } } } },
  { what: 'mua mồi', shop: 'rod_shop', tab: 'Mồi câu', row: 'Mồi tép', press: 'Mua 5 mồi 150 Xu', ask: 'Mua Mồi tép?', price: 'Giá150 Xu', left: 850, after: { equipment: { baits: { shrimp: 5 } } } },
  { what: 'sửa có phí', at: 'village', shop: 'rod_shop', tab: 'Sửa cần', row: 'Cần sắt', press: 'Sửa 20 điểm 80 Xu', ask: 'Sửa Cần sắt?', price: 'Giá80 Xu', left: 920, after: { equipment: { rods: { iron_rod: 100 } } } },
  { what: 'dùng ngay', shop: 'food_shop', row: 'Trà sữa', press: 'Dùng ngay', ask: 'Mua Trà sữa?', price: 'Giá85 Xu', left: 915, after: { stats: { stamina: 100, hunger: 100 }, foodBag: [] } },
  { what: 'cất túi', shop: 'food_shop', row: 'Bánh mì', press: 'Cất túi', ask: 'Mua Bánh mì?', price: 'Giá40 Xu', left: 960, after: { stats: { stamina: 60, hunger: 90 }, foodBag: ['bread'] } },
  { what: 'bán một con', shop: 'fish_shop', row: 'Cá rô', press: 'Bán 42 Xu', ask: 'Bán Cá rô đồng?', price: 'Nhận được42 Xu', left: 1042, after: { basket: FISH.slice(1) } },
  { what: 'bán tất cả (TC-T27.4)', shop: 'fish_shop', row: null, press: 'Bán tất cả', ask: 'Bán tất cả 3 con?', price: 'Nhận được552 Xu', left: 1552, after: { basket: [] } },
  { what: 'vé lượt', at: 'village', shop: 'bus_stop', row: 'Hồ Mũi Đá', press: 'Đi một lượt 50 Xu', ask: 'Đi Hồ Mũi Đá một lượt?', price: 'Giá50 Xu', left: 950, after: { location: { sceneId: 'lake_deep', unlockedLakes: ['lake_eco'] } } },
  { what: 'mở mãi', at: 'village', shop: 'bus_stop', row: 'Hồ Mũi Đá', press: 'Mở mãi 500 Xu', ask: 'Mở mãi Hồ Mũi Đá?', price: 'Giá500 Xu', left: 500, after: { location: { sceneId: 'lake_deep', unlockedLakes: ['lake_eco', 'lake_deep'] } } },
];
const xu = (n: number) => `${n.toLocaleString('vi-VN')} Xu`;

for (const { what, at = 'lake_eco', shop, tab, row, press, ask, price, left, after } of CASES)
  test(`TC-T27.1, TC-T27.2: ${what} thì hỏi lại; Thôi, Esc, Space không mất gì; đồng ý mới đổi`, async ({ page }) => {
    await enter(page, at, shop, tab);
    const before = await goods(page);
    const opener = button(page, row, press);
    const back = [() => page.keyboard.press('Space'), () => page.keyboard.press('Escape'), () => asking(page).getByRole('button', { name: 'Thôi' }).click()];
    for (const leave of back) {
      // lùi về đúng bảng, đúng mục, focus ở nút vừa bấm: Enter là hỏi lại lần nữa
      if (leave === back[0]) await opener.click();
      else await page.keyboard.press('Enter');
      await expect(page.getByRole('dialog', { name: ask, exact: true })).toBeVisible();
      await expect(asking(page)).toContainText(price);
      await expect(asking(page)).toContainText(`Đang có${xu(1000)}`);
      await expect(asking(page)).toContainText(`${left > 1000 ? 'Sẽ có' : 'Còn lại'}${xu(left)}`);
      await leave();
      await expect(asking(page)).toHaveCount(0);
      await expect(opener).toBeFocused();
      if (tab) await expect(page.getByRole('tab', { name: tab })).toHaveAttribute('aria-selected', 'true');
    }
    expect(await goods(page)).toEqual(before);
    await expect(page.locator('.charge')).toHaveCount(0);
    await opener.click();
    await agree(page);
    expect(await goods(page)).toMatchObject({ currency: { xu: left }, ...after });
  });

test('TC-T27.3 (AC-FR32.3): sửa miễn phí, xin mồi cơm, đi Hồ Sinh Thái thì làm ngay', async ({ page }) => {
  await enter(page, 'village', 'rod_shop', 'Sửa cần', (s) => ((s.currency.xu = 0), (s.equipment.rods = { bamboo_old: 0 })));
  await button(page, 'Cần tre', /Sửa miễn phí/).click();
  await expect(asking(page)).toHaveCount(0);
  await page.getByRole('tab', { name: 'Mồi câu' }).click();
  await button(page, 'Mồi cơm', 'Xin 5 mồi').click();
  await expect(asking(page)).toHaveCount(0);
  expect((await goods(page)).equipment).toMatchObject({ rods: { bamboo_old: 10 }, baits: { rice: 5 } });
  await page.keyboard.press('Escape');
  await goTo(page, 'village', 'bus_stop');
  await button(page, 'Hồ Sinh Thái', 'Đi').click();
  expect(await view(page)).toMatchObject({ scene: 'lake_eco', openPanel: null });
});

test('TC-T27.10 (AC-FR32.5): Cần sắt 0/100, 50 Xu thì hỏi sửa 12 điểm giá 48 Xu, còn 2 Xu', async ({ page }) => {
  await enter(page, 'village', 'rod_shop', 'Sửa cần', (s) => ((s.currency.xu = 50), (s.equipment.rods.iron_rod = 0)));
  await button(page, 'Cần sắt', 'Sửa 12 điểm 48 Xu').click();
  for (const text of ['Thêm 12 điểm, thành 12/100', 'Giá48 Xu', 'Còn lại2 Xu']) await expect(asking(page)).toContainText(text);
  await agree(page);
  expect(await goods(page)).toMatchObject({ currency: { xu: 2 }, equipment: { rods: { iron_rod: 12 } } });
});

test('TC-T27.10 (AC-FR32.6): 600 Xu thì vé lượt ghi còn 550, mở mãi ghi còn 100', async ({ page }) => {
  await enter(page, 'village', 'bus_stop', undefined, (s) => (s.currency.xu = 600));
  await button(page, 'Hồ Mũi Đá', 'Đi một lượt 50 Xu').click();
  await expect(asking(page)).toContainText('Còn lại550 Xu');
  await page.keyboard.press('Escape');
  await button(page, 'Hồ Mũi Đá', 'Mở mãi 500 Xu').click();
  await expect(asking(page)).toContainText('Còn lại100 Xu');
});

test('TC-T27.5 (AC-FR33.1, AC-FR33.2): 17 món và hồ có hình khác nhau từng đôi, trình đọc màn hình chỉ đọc tên một lần', async ({ page }) => {
  const seen = new Map<string, string>();
  const collect = async (count: number) => {
    const rows = await page.getByRole('listitem').evaluateAll((all) =>
      all.map((li) => {
        const c = li.querySelector<HTMLCanvasElement>('canvas[data-item]')!;
        return { id: c.dataset.item!, hidden: c.getAttribute('aria-hidden'), image: c.toDataURL(), name: li.querySelector('b')!.textContent!.split(',')[0]!, text: li.textContent! };
      }),
    );
    expect(rows).toHaveLength(count);
    for (const { id, hidden, image, name, text } of rows) {
      seen.set(id, image);
      expect(hidden, id).toBe('true');
      expect(text.split(name), id).toHaveLength(2);
    }
  };
  await enter(page, 'lake_eco', 'rod_shop');
  await collect(5);
  await page.getByRole('tab', { name: 'Mồi câu' }).click();
  await collect(4);
  await page.keyboard.press('Escape');
  await goTo(page, 'lake_eco', 'food_shop');
  await collect(5);
  await page.keyboard.press('Escape');
  await goTo(page, 'lake_eco', 'bus_stop');
  await goTo(page, 'village', 'bus_stop');
  await collect(3);
  expect(seen.size).toBe(17);
  expect(new Set(seen.values()).size).toBe(17);
});

test('TC-T27.6 (AC-FR34.4, AC-FR34.5): click người ở vỉa hè thì chỉ đi tới; click người đợi xe thì mở bảng tuyến', async ({ page }) => {
  await openRaw(page, lakeSave((s) => (s.location.sceneId = 'village')));
  const [waiting, strolling] = (['waiting', 'strolling'] as const).map((id) => SCENES.village.passersby!.find((p) => p.id === id)!);
  // click ngang ngực; người vẽ cao khoảng 55 đơn vị
  await click(page, strolling!.x, strolling!.y - 15);
  await settled(page);
  const { player, openPanel, phase } = await view(page);
  expect({ openPanel, phase }).toEqual({ openPanel: null, phase: 'free' });
  expect(Math.hypot(player.x - strolling!.x, player.y - strolling!.y)).toBeLessThan(30);
  await click(page, waiting!.x, waiting!.y - 15);
  await settled(page);
  await expect(page.getByRole('dialog', { name: 'Bến xe buýt' })).toBeVisible();
});

const card = (page: Page) => page.locator('.charge');
const frame = (page: Page) => card(page).locator('canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL());

/** Ghi giờ mỗi lần thẻ đổi: món đang hiện, hoặc `null` khi thẻ hết. Đo trong trang nên máy chậm không làm lệch. */
const watchCard = (page: Page) =>
  page.evaluate(() => {
    const log: { food: string | null; at: number }[] = [];
    Object.assign(window, { __meals: log });
    const slot = document.querySelector('.charge-slot')!;
    new MutationObserver(() => log.push({ food: slot.querySelector<HTMLElement>('.charge')?.dataset.food ?? null, at: performance.now() })).observe(slot, { childList: true });
  });
const meals = (page: Page): Promise<{ food: string | null; at: number }[]> => page.evaluate(() => (window as any).__meals);

test('TC-T27.12 (AC-FR35.1): dùng ngay Trà sữa thì thẻ ghi số thật được cộng, vòng chạy, thanh chỉ số dâng lên, tự hết trong 2 giây', async ({ page }) => {
  await enter(page, 'lake_eco', 'food_shop');
  await expect(page.locator('.meter-fill').first()).toHaveCSS('transition-duration', '0.9s');
  await watchCard(page);
  await button(page, 'Trà sữa', 'Dùng ngay').click();
  await agree(page);
  await expect(card(page)).toHaveText('Trà sữaThể lực +40Độ no +10');
  const first = await frame(page);
  await expect.poll(() => frame(page)).not.toBe(first);
  await expect(card(page)).toHaveCount(0);
  const [shown, gone] = await meals(page);
  expect([shown!.food, gone!.food]).toEqual(['milk_tea', null]);
  // thêm một chút cho khung hình cuối trên máy chậm
  expect(gone!.at - shown!.at).toBeLessThan(2100);
});

test('TC-T27.12, TC-T27.14 (AC-FR15.4): ở phố ăn Bánh mì từ túi cũng có thẻ; ăn lúc no thì ghi đã đầy', async ({ page }) => {
  await openRaw(page, lakeSave((s) => ((s.location.sceneId = 'village'), (s.foodBag = ['bread', 'combo_lunch', 'bread']), (s.stats = { stamina: 60, hunger: 40 }))));
  await page.getByRole('button', { name: 'Hành trang' }).click();
  await page.getByRole('tab', { name: 'Đồ ăn' }).click();
  await button(page, 'Bánh mì', 'Ăn').click();
  await expect(card(page)).toHaveText('Bánh mìThể lực +10Độ no +35');
  expect(await goods(page)).toMatchObject({ currency: { xu: 320 }, stats: { stamina: 70, hunger: 75 }, foodBag: ['combo_lunch', 'bread'] });
  await button(page, 'Cơm hộp', 'Ăn').click();
  await expect(card(page)).toHaveText('Cơm hộp thập cẩmThể lực +30Độ no +25');
  await button(page, 'Bánh mì', 'Ăn').click();
  await expect(card(page)).toHaveText('Bánh mìThể lực đã đầyĐộ no đã đầy');
});

test('TC-T27.13 (AC-FR35.2): thẻ đang chạy vẫn ăn tiếp và đóng bảng được, món mới thay món cũ', async ({ page }) => {
  await openRaw(page, lakeSave((s) => ((s.foodBag = ['water', 'bread']), (s.stats = { stamina: 10, hunger: 10 }))));
  await page.getByRole('button', { name: 'Hành trang' }).click();
  await page.getByRole('tab', { name: 'Đồ ăn' }).click();
  await watchCard(page);
  // bấm liền trong một lần gọi, để thẻ đầu chắc chắn còn đang chạy
  await page.evaluate(async () => {
    const eat = (name: string) => [...document.querySelectorAll('.row')].find((r) => r.textContent!.includes(name))!.querySelector<HTMLElement>('.row-action button')!.click();
    eat('Nước lọc');
    await new Promise((r) => setTimeout(r, 300));
    eat('Bánh mì');
  });
  await expect(card(page)).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(card(page)).toHaveCount(0);
  // Nước lọc sang thẳng Bánh mì, không có lúc nào thẻ tắt ở giữa
  expect((await meals(page)).map((m) => m.food)).toEqual(['water', 'bread', null]);
  expect((await goods(page)).foodBag).toEqual([]);
});

test('TC-T27.13 (AC-FR35.3): giảm chuyển động thì hình đứng yên, vẫn có chữ và số', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enter(page, 'lake_eco', 'food_shop');
  await button(page, 'Trà sữa', 'Dùng ngay').click();
  await agree(page);
  await expect(card(page)).toHaveText('Trà sữaThể lực +40Độ no +10');
  await expect(card(page)).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.meter-fill').first()).toHaveCSS('transition-duration', '0s');
  // lấy hai ảnh trong một lần gọi, để thẻ không kịp hết giờ ở giữa
  const frames = await card(page).locator('canvas').evaluate(async (c: HTMLCanvasElement) => {
    const first = c.toDataURL();
    for (let i = 0; i < 12; i++) await new Promise((r) => requestAnimationFrame(r));
    return [first, c.toDataURL()];
  });
  expect(frames[1]).toBe(frames[0]);
});

test('TC-T27.13 (AC-FR35.4): cất túi thì không có hiệu ứng', async ({ page }) => {
  await enter(page, 'lake_eco', 'food_shop');
  await button(page, 'Trà sữa', 'Cất túi').click();
  await agree(page);
  await page.waitForTimeout(200);
  await expect(card(page)).toHaveCount(0);
  expect((await goods(page)).stats).toEqual({ stamina: 60, hunger: 90 });
});

test('TC-T27.15: đồng ý bằng Enter rồi lỡ bấm Enter, Space thêm lần nữa thì không mua hay bán tiếp', async ({ page }) => {
  await enter(page, 'lake_eco', 'food_shop');
  const buy = async () => {
    await page.keyboard.press('Enter');
    await expect(asking(page).getByRole('button', { name: 'Thôi' })).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(asking(page)).toHaveCount(0);
  };
  const xuNow = async () => (await view(page)).hud.xu;
  // "Dùng ngay" xong thì focus về bảng
  await button(page, 'Nước lọc', 'Dùng ngay').focus();
  await buy();
  await expect(page.getByRole('dialog', { name: 'Cô Hàng Rong' })).toBeFocused();
  for (const key of ['Enter', 'Space']) await page.keyboard.press(key);
  await expect(asking(page)).toHaveCount(0);
  expect(await xuNow()).toBe(975);
  // "Cất túi" xong thì focus ở nút cũ: Enter chỉ mở câu hỏi, Space là "Thôi"
  const keep = button(page, 'Nước lọc', 'Cất túi');
  await keep.focus();
  await buy();
  await expect(keep).toBeFocused();
  for (const key of ['Enter', 'Space']) await page.keyboard.press(key);
  await expect(asking(page)).toHaveCount(0);
  expect(await xuNow()).toBe(950);
});

test('TC-T27.16: mua vé tới hồ, về phố rồi mở lại bến xe thì thấy bảng tuyến, không thấy câu hỏi cũ', async ({ page }) => {
  await enter(page, 'village', 'bus_stop');
  await button(page, 'Hồ Mũi Đá', 'Đi một lượt 50 Xu').click();
  await agree(page);
  await goTo(page, 'lake_deep', 'bus_stop');
  await expect(asking(page)).toHaveCount(0);
  await page.getByRole('dialog', { name: 'Về phố?' }).getByRole('button', { name: 'Về phố' }).click();
  await arrivedByBus(page);
  await goTo(page, 'village', 'bus_stop');
  await expect(page.getByRole('dialog', { name: 'Bến xe buýt' })).toBeVisible();
  await expect(asking(page)).toHaveCount(0);
});
