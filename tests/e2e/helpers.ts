import type { Page } from '@playwright/test';
import { expect } from '../setup.ts';
import { readFileSync } from 'node:fs';
import { SCENES } from '../../src/core/data/scenes.ts';
import type { Save, SceneId } from '../../src/core/save.ts';
import type { TargetId } from '../../src/core/types.ts';
import { KEYS } from '../../src/platform/saveStore.ts';

export const SAVE = KEYS.save;
export const BACKUP = KEYS.backup;
export const ready = 'html[data-boot="ready"]';
export const fixture = () => readFileSync('tests/fixtures/deep-lake.json', 'utf8');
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

/** Click giữa vùng của một vật rồi chờ đi tới. Tọa độ lấy từ dữ liệu cảnh, nên đổi bố cục không phải sửa test. */
export async function goTo(page: Page, scene: SceneId, target: TargetId) {
  const { x0, y0, x1, y1 } = SCENES[scene].targets[target]!.hits[0]!;
  await click(page, (x0 + x1) / 2, (y0 + y1) / 2);
  await settled(page);
}
