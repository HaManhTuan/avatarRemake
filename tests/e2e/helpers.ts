import type { Locator, Page } from '@playwright/test';
import { expect } from '../setup.ts';
import { readFileSync } from 'node:fs';
import { QUESTS } from '../../src/core/data/quests.ts';
import { SCENES } from '../../src/core/data/scenes.ts';
import type { Save, SceneId } from '../../src/core/save.ts';
import { dayOf } from '../../src/core/clock.ts';
import type { TargetId } from '../../src/core/types.ts';
import { KEYS } from '../../src/platform/saveStore.ts';

export const SAVE = KEYS.save;
export const BACKUP = KEYS.backup;
export const ready = 'html[data-boot="ready"]';
/** Ngày hôm nay theo giờ máy. */
export const today = () => dayOf(Date.now());
/** Bản lưu mẫu. Việc hôm nay đã xong hết, để test khác không dính tiền thưởng ngẫu nhiên. */
export function fixture(): string {
  const save: Save = JSON.parse(readFileSync('tests/fixtures/deep-lake.json', 'utf8'));
  const items = QUESTS.slice(0, 3).map(({ type, target }) => ({ type, target, progress: target, rewarded: true }));
  return JSON.stringify({ ...save, quests: { date: today(), items, bonusPaid: true } });
}
/** Bản lưu mẫu, đang đứng ở Hồ Sinh Thái. */
export function lakeSave(change: (s: Save) => void = () => {}): string {
  const save: Save = JSON.parse(fixture());
  save.location = { sceneId: 'lake_eco', unlockedLakes: ['lake_eco'] };
  change(save);
  return JSON.stringify(save);
}
/** Giỏ 3 con, tất cả 552 Xu. */
export const FISH: Save['basket'] = [
  { speciesId: 'ca_ro', weight: 0.85, value: 42 },
  { speciesId: 'ca_chep', weight: 1.65, value: 60 },
  { speciesId: 'ca_map', weight: 9.5, value: 450 },
];
/** Đang ở Hồ Mũi Đá bằng vé một lượt: ra bến xe thì được hỏi lại trước khi về phố. */
export const ticketSave = () => lakeSave((s) => (s.location = { sceneId: 'lake_deep', unlockedLakes: ['lake_eco'] }));
export const view = (page: Page) => page.evaluate(() => (window as any).__gameTest.view());
export const saved = (page: Page): Promise<Save> => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), SAVE);

/** Ghi bản lưu rồi tải lại để game mở từ đó. */
export async function openRaw(page: Page, raw: string) {
  await page.goto('/');
  await page.evaluate(([k, v]) => localStorage.setItem(k!, v!), [SAVE, raw]);
  await page.reload();
  await page.waitForSelector(ready);
}

/** Chờ xe buýt chạy xong, nếu có. Đợi hai khung hình để lệnh đổi cảnh kịp được vẽ. */
export async function arrivedByBus(page: Page) {
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await expect(page.locator('html[data-ride]')).toHaveCount(0, { timeout: 15_000 });
}

/** Click theo hệ 480x240 của core; khung phóng theo cửa sổ nên quy đổi theo cỡ thật của canvas. */
export async function click(page: Page, x: number, y: number) {
  await arrivedByBus(page);
  const scene = page.locator('#scene');
  const { width, height } = (await scene.boundingBox())!;
  await scene.click({ position: { x: (x / 480) * width, y: (y / 240) * height } });
}
export const settled = (page: Page) => expect.poll(async () => (await view(page)).phase, { timeout: 15_000 }).not.toBe('walking');

/** Click giữa vùng của một vật, không chờ đi tới. Tọa độ lấy từ dữ liệu cảnh, nên đổi bố cục không phải sửa test. */
export function clickTarget(page: Page, scene: SceneId, target: TargetId) {
  const { x0, y0, x1, y1 } = SCENES[scene].targets[target]!.hits[0]!;
  return click(page, (x0 + x1) / 2, (y0 + y1) / 2);
}

export const ARROW_KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;
/** Đang đứng ở chỗ câu: quăng, chờ cá cắn, giật rồi bấm đúng hết chuỗi phím. */
export async function winTurn(page: Page) {
  const phase = () => expect.poll(async () => (await view(page)).phase, { timeout: 15_000 });
  await page.keyboard.press('Space');
  await phase().toBe('bite');
  await page.keyboard.press('Space');
  for (const k of (await view(page)).qte.keys as (keyof typeof ARROW_KEYS)[]) await page.keyboard.press(ARROW_KEYS[k]);
}

/** Bảng hỏi lại trước khi mua, bán (FR32). */
export const asking = (page: Page) => page.locator('[data-step="trade"]');
/** Đồng ý ở bảng hỏi lại rồi chờ bảng đó đóng. */
export async function agree(page: Page) {
  await asking(page).locator('.panel-choices button').last().click();
  await expect(asking(page)).toHaveCount(0);
}

/** Click một vật rồi chờ đi tới. */
export async function goTo(page: Page, scene: SceneId, target: TargetId) {
  await clickTarget(page, scene, target);
  await settled(page);
}

/** Chữ của các phần tử tràn khỏi bảng hoặc bị cắt; rỗng là ổn. */
export const overflowing = (panel: Locator) =>
  panel.evaluate((el) => {
    const box = el.getBoundingClientRect();
    return [...el.querySelectorAll<HTMLElement>('.row *, .tab')]
      .filter((c) => {
        const r = c.getBoundingClientRect();
        return r.left < box.left || r.right > box.right || (c.scrollWidth > c.clientWidth + 1 && getComputedStyle(c).display !== 'inline');
      })
      .map((c) => c.textContent);
  });
