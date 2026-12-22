import { expect, TEST_URL, test } from '../setup.ts';
import { click, fixture, openRaw, ready, saved, settled, view } from './helpers.ts';
import { SCENES } from '../../src/core/data/scenes.ts';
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
      for (const npc of SCENES[lake].npcs) {
        const tag = labels.find((l) => l.text === npc.name)!;
        expect(Math.abs(tag.x + tag.w / 2 - npc.x * 2)).toBeLessThan(1);
        expect(tag.y + tag.h).toBeLessThan(npc.y * 2 - 115 * scaleAt(npc.y));
      }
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

test('TC-T16.6: chọn bộ 2 thì hiện tạm hình bộ 1, bản lưu ghi đúng bộ đã chọn', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector(ready);
  const preview = () => page.locator('canvas.look').evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const first = await preview();
  await page.getByRole('radio', { name: 'Bộ 2' }).check({ force: true });
  expect(await preview()).toBe(first);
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
