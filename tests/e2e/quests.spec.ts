import type { Page } from '@playwright/test';
import type { Quest, Save, SceneId } from '../../src/core/save.ts';
import { expect, test } from '../setup.ts';
import { agree, fixture, goTo, openRaw, saved, today } from './helpers.ts';

test.describe.configure({ timeout: 60_000 });

const board = (page: Page) => page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
const ITEMS: Quest[] = [
  { type: 'sell_xu', target: 500, progress: 450, rewarded: false },
  { type: 'catch_any', target: 10, progress: 10, rewarded: true },
  { type: 'catch_at_lake', target: 5, progress: 3, rewarded: false, lakeId: 'lake_eco' },
];

async function open(page: Page, sceneId: SceneId, items: Quest[], change: (s: Save) => void = () => {}) {
  const save: Save = JSON.parse(fixture());
  save.location = { sceneId, unlockedLakes: ['lake_eco'] };
  save.quests = { date: today(), items, bonusPaid: false };
  change(save);
  await openRaw(page, JSON.stringify(save));
}
async function expectBoard(page: Page) {
  await expect(board(page).getByRole('listitem')).toHaveCount(3);
  await expect(board(page).getByRole('listitem').nth(0)).toContainText('Bán cá được 500 Xu450/500');
  await expect(board(page).getByRole('listitem').nth(1)).toContainText('Đã nhận 100 Xu');
  await expect(board(page).getByRole('listitem').nth(2)).toContainText('Câu 5 con ở Hồ Sinh Thái3/5');
  await expect(board(page)).toContainText('Đã xong 1/3');
}

test('TC-T13.9: xem việc bằng bảng nhiệm vụ ở phố', async ({ page }) => {
  await open(page, 'village', ITEMS);
  await goTo(page, 'village', 'quest_board');
  await expectBoard(page);
});

test('TC-T13.9: xem việc bằng nút Nhiệm vụ khi ở hồ', async ({ page }) => {
  await open(page, 'lake_eco', ITEMS);
  await page.getByRole('button', { name: 'Nhiệm vụ' }).click();
  await expectBoard(page);
});

test('TC-T13.1 (AC-FR18.1): xong việc thì có thông báo ghi tên việc và số Xu, không che nút của bảng', async ({ page }) => {
  await open(page, 'lake_eco', ITEMS, (s) => ((s.currency.xu = 0), (s.basket = [{ speciesId: 'ca_ro', weight: 1, value: 50 }])));
  await goTo(page, 'lake_eco', 'fish_shop');
  await page.getByRole('button', { name: 'Bán tất cả' }).click();
  await agree(page);
  const toast = page.locator('.toast');
  await expect(toast).toContainText('Bán cá được 500 Xu');
  await expect(toast).toContainText('Được thưởng 100 Xu');
  await expect(page.locator('.hud')).toContainText('150');
  const [t, p] = [(await toast.boundingBox())!, (await page.getByRole('dialog', { name: 'Thương Lái' }).boundingBox())!];
  expect(t.x).toBeGreaterThanOrEqual(p.x + p.width);
  expect((await saved(page)).quests.items[0]).toMatchObject({ progress: 500, rewarded: true });
  await expect(toast).toHaveCount(0, { timeout: 8000 });
});

test('việc cuối cùng trong ngày thì báo cả phần thưởng thêm', async ({ page }) => {
  await open(page, 'lake_eco', ITEMS.map((q, i) => (i ? { ...q, progress: q.target, rewarded: true } : q)), (s) => ((s.currency.xu = 0), (s.basket = [{ speciesId: 'ca_ro', weight: 1, value: 50 }])));
  await goTo(page, 'lake_eco', 'fish_shop');
  await page.getByRole('button', { name: 'Bán tất cả' }).click();
  await agree(page);
  await expect(page.locator('.toast')).toContainText('Đủ 3 việc, thêm 200 Xu');
  expect(await saved(page)).toMatchObject({ currency: { xu: 350 }, quests: { bonusPaid: true } });
});
