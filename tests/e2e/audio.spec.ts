import type { Page } from '@playwright/test';
import { expect, test } from '../setup.ts';
import { click, lakeSave, openRaw, ready, settled, view } from './helpers.ts';

test.describe.configure({ timeout: 45_000 });

/** Đếm số nốt trang đã phát, qua Web Audio thật của trình duyệt. */
const countNotes = (page: Page) =>
  page.addInitScript(() => {
    (window as any).notes = 0;
    const { start } = OscillatorNode.prototype;
    OscillatorNode.prototype.start = function (...args) {
      (window as any).notes++;
      return start.apply(this, args);
    };
  });
const notes = (page: Page): Promise<number> => page.evaluate(() => (window as any).notes);
async function castAndBite(page: Page) {
  await click(page, 240, 143);
  await settled(page);
  await page.keyboard.press('Space');
  await expect.poll(async () => (await view(page)).phase).toBe('waiting');
  const cast = await notes(page);
  await expect.poll(async () => (await view(page)).phase, { timeout: 15_000 }).toBe('bite');
  return { cast, bite: await notes(page) };
}

test('TC-T18.1 trên trang thật: quăng câu và cá cắn đều có tiếng', async ({ page }) => {
  await countNotes(page);
  await openRaw(page, lakeSave());
  const { cast, bite } = await castAndBite(page);
  expect(cast).toBeGreaterThan(0);
  expect(bite).toBeGreaterThan(cast);
});

test('TC-T18.6, TC-T18.2: tắt tiếng rồi F5 thì nút vẫn ở trạng thái tắt và cá cắn không có tiếng', async ({ page }) => {
  await countNotes(page);
  await openRaw(page, lakeSave());
  await page.getByRole('button', { name: 'Tắt tiếng' }).click();
  await expect(page.getByRole('button', { name: 'Bật tiếng' })).toBeVisible();
  await page.reload();
  await page.waitForSelector(ready);
  await expect(page.getByRole('button', { name: 'Bật tiếng' })).toBeVisible();
  expect(await castAndBite(page)).toEqual({ cast: 0, bite: 0 });
});

test('bật tắt trong Menu cũng đổi nút ở thanh dưới, và Menu vẫn mở', async ({ page }) => {
  await openRaw(page, lakeSave());
  await page.getByRole('button', { name: 'Menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await menu.getByRole('button', { name: 'Tắt tiếng' }).click();
  await expect(menu).toContainText('Đang tắt');
  await expect(menu.getByRole('button', { name: 'Bật tiếng' })).toBeFocused();
  expect((await view(page)).settings.muted).toBe(true);
});

test('phím bấm sau khi trang khựng một nhịp không nuốt mất tiếng cá cắn', async ({ page }) => {
  await countNotes(page);
  await openRaw(page, lakeSave());
  await click(page, 240, 143);
  await settled(page);
  await page.keyboard.press('Space');
  await expect.poll(async () => (await view(page)).phase).toBe('waiting');
  // không khung hình nào chạy trong lúc cá cắn, nên phím bấm là thứ đầu tiên đẩy game đi tiếp
  const [before, after] = await page.evaluate(async () => {
    const held: FrameRequestCallback[] = [];
    const raf = window.requestAnimationFrame;
    window.requestAnimationFrame = (f) => held.push(f);
    await new Promise((r) => setTimeout(r, 100));
    const count = (window as any).notes;
    const started = performance.now();
    do {
      await new Promise((r) => setTimeout(r, 100));
      document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'ShiftLeft', bubbles: true }));
    } while ((window as any).__gameTest.view().phase === 'waiting' && performance.now() - started < 15_000);
    window.requestAnimationFrame = raf;
    for (const f of held) raf(f);
    return [count, (window as any).notes];
  });
  expect(after).toBeGreaterThan(before!);
});
