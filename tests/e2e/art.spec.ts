import { expect, TEST_URL, test } from '../setup.ts';
import { click, fixture, goTo, openRaw, ready, saved, settled, view } from './helpers.ts';
import type { Save } from '../../src/core/save.ts';
import { scaleAt } from '../../src/render/motion.ts';

interface Box { text: string; x: number; y: number; w: number; h: number }
const drawn = (page: import('@playwright/test').Page) =>
  page.evaluate(() => {
    // đọc một lần để tên và vị trí cùng một khung hình
    const t = (window as any).__gameTest;
    return { labels: t.labels() as Box[], sign: t.busSign() as Box, player: t.drawnAt() as { x: number; y: number } };
  });
const overlap = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

for (const lake of ['lake_eco', 'lake_deep', 'lake_moon'] as const)
  test(`TC-T16.4: ${lake} — tên trên đầu, đi theo nhân vật, không che biển bến xe`, async ({ page }) => {
    const save: Save = JSON.parse(fixture());
    save.location.sceneId = lake;
    save.profile.name = 'Bờm_9x';
    await openRaw(page, JSON.stringify(save));
    const check = async () => {
      const { labels, sign, player } = await drawn(page);
      const mine = labels.find((l) => l.text === 'Bờm_9x')!;
      // giữa tên trùng giữa người, đáy tên cao hơn đầu (người cao hơn 90 điểm ảnh)
      expect(Math.abs(mine.x + mine.w / 2 - player.x * 2)).toBeLessThan(1);
      expect(mine.y + mine.h).toBeLessThan(player.y * 2 - 115 * scaleAt(player.y));
      // không ai khác có tên trên đầu (AC-FR3.5)
      expect(labels.map((l) => l.text).filter((t) => t !== 'Bờm_9x' && t !== 'Bến xe')).toEqual([]);
      for (const l of labels) expect(overlap(l, sign), l.text).toBe(false);
      return mine;
    };
    const before = await check();
    await click(page, 60, lake === 'lake_eco' ? 225 : 222);
    await click(page, 130, 222);
    expect((await view(page)).phase).toBe('walking');
    await check();
    await settled(page);
    expect((await check()).x).not.toBe(before.x);
  });

test('TC-T15.3: tạo Nữ bộ 2 rồi vào hồ thì nhân vật trong game mặc đúng bộ đó, cả lúc đi lẫn lúc cầm cần', async ({ page }) => {
  // giữa trưa, để màu áo không bị lớp trời nhuộm
  await page.clock.setFixedTime(new Date(2026, 11, 22, 12));
  await page.goto('/');
  await page.waitForSelector(ready);
  await page.getByText('Nữ', { exact: true }).click();
  await page.getByRole('radio', { name: 'Bộ 2' }).check({ force: true });
  await page.getByLabel('Tên nhân vật').fill('Bống');
  await page.getByRole('button', { name: 'Bắt đầu' }).click();
  await expect(page.getByRole('dialog', { name: /^Hướng dẫn/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await goTo(page, 'village', 'bus_stop');
  await page.getByRole('listitem').filter({ hasText: 'Hồ Sinh Thái' }).getByRole('button').click();
  /** Số điểm ảnh màu váy hồng của bộ này quanh nhân vật. */
  const pink = () =>
    page.evaluate(() => {
      const { x, y } = (window as any).__gameTest.drawnAt();
      const scene = document.querySelector<HTMLCanvasElement>('#scene')!;
      const k = scene.width / 480;
      const { data } = scene.getContext('2d')!.getImageData((x - 20) * k, (y - 50) * k, 40 * k, 50 * k);
      let n = 0;
      for (let i = 0; i < data.length; i += 4) if (Math.abs(data[i]! - 244) + Math.abs(data[i + 1]! - 101) + Math.abs(data[i + 2]! - 127) < 12) n++;
      return n / (k * k);
    });
  await click(page, 240, 143);
  expect((await view(page)).phase).toBe('walking');
  expect(await pink()).toBeGreaterThan(40);
  await settled(page);
  await page.keyboard.press('Space');
  await expect.poll(async () => (await view(page)).phase).toBe('waiting');
  expect(await pink()).toBeGreaterThan(40);
});

test('chọn bộ 2 thì khung xem trước đổi hình, bản lưu ghi đúng bộ đã chọn', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector(ready);
  const preview = () => page.locator('canvas.look').evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const first = await preview();
  await page.getByRole('radio', { name: 'Bộ 2' }).check({ force: true });
  expect(await preview()).not.toBe(first);
  await page.getByLabel('Tên nhân vật').fill('Bờm_9x');
  await page.getByRole('button', { name: 'Bắt đầu' }).click();
  await expect.poll(async () => (await saved(page))?.profile.outfitId).toBe('male2');
});

test('TC-T16.7: trang mẫu hiện 4 cảnh khác hẳn nhau, không cảnh nào trống', async ({ page }) => {
  await page.goto(`${TEST_URL}preview.html`);
  await page.waitForSelector('body[data-ready="true"]');
  const scenes = await page.locator('canvas[data-scene]').evaluateAll((all) =>
    (all as HTMLCanvasElement[]).map((c) => {
      // lấy mẫu thưa trên lưới 48x24
      const data = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      const out: number[] = [];
      for (let y = 10; y < c.height; y += 20) for (let x = 10; x < c.width; x += 20) out.push(...data.slice((y * c.width + x) * 4, (y * c.width + x) * 4 + 3));
      return out;
    }),
  );
  expect(scenes).toHaveLength(4);
  const differing = (a: number[], b: number[]) => a.filter((v, i) => Math.abs(v - b[i]!) > 24).length / a.length;
  scenes.forEach((a, i) => {
    expect(new Set(a).size).toBeGreaterThan(40);
    for (const b of scenes.slice(i + 1)) expect(differing(a, b)).toBeGreaterThan(0.1);
  });
});

test('TC-T8.14: mỗi biểu cảm một ảnh khác nhau, bong bóng cạnh đầu không che tên', async ({ page }) => {
  await page.goto(`${TEST_URL}preview.html`);
  await page.waitForSelector('body[data-ready="true"]');
  const faces = await page.locator('canvas[data-face]').evaluateAll((all) =>
    (all as HTMLCanvasElement[]).map((c) => ({ id: c.dataset.face!, image: c.dataset.body!, name: c.dataset.name!, bubble: c.dataset.bubble })),
  );
  expect(faces).toHaveLength(14);
  expect(new Set(faces.map((f) => f.image)).size).toBe(14);
  for (const f of faces.filter((f) => f.bubble)) {
    const bubble = JSON.parse(f.bubble!) as Box;
    expect(overlap(bubble, JSON.parse(f.name) as Box), f.id).toBe(false);
    // canvas 180, chân ở (90, 170): bong bóng ngang tầm đầu, cách giữa người dưới 60
    expect(Math.abs(bubble.x + bubble.w / 2 - 90), f.id).toBeLessThan(60);
    expect(bubble.y, f.id).toBeGreaterThan(170 - 128);
  }
});

test('TC-T15.4, TC-T17.1: 6 bộ đồ khác nhau ở cả 7 dáng, 8 mặt trên mỗi nhân vật, 16 loài cá không trùng hình', async ({ page }) => {
  await page.goto(`${TEST_URL}preview.html`);
  await page.waitForSelector('body[data-ready="true"]');
  const images = (kind: 'pose' | 'mood' | 'fish') =>
    page.locator(`canvas[data-${kind}]`).evaluateAll((all, k) => (all as HTMLCanvasElement[]).map((c) => [c.dataset[k]!, c.toDataURL()] as const), kind);
  const poses = await images('pose');
  expect(poses).toHaveLength(6 * 7);
  expect(new Set(poses.map(([, image]) => image)).size).toBe(6 * 7);
  const moods = await images('mood');
  expect(moods).toHaveLength(6 * 8);
  for (const outfit of ['male1', 'male2', 'male3', 'female1', 'female2', 'female3']) expect(new Set(moods.filter(([id]) => id.startsWith(outfit)).map(([, image]) => image)).size, outfit).toBe(8);
  const fish = await images('fish');
  expect(fish).toHaveLength(16);
  expect(new Set(fish.map(([, image]) => image)).size).toBe(16);
});
