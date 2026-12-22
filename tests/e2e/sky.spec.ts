import type { Page } from '@playwright/test';
import { SCENES } from '../../src/core/data/scenes.ts';
import type { Save, SceneId } from '../../src/core/save.ts';
import { expect, test } from '../setup.ts';
import { fixture, openRaw } from './helpers.ts';

/** Mở game ở một cảnh với đồng hồ máy đứng ở giờ cho trước. */
async function at(page: Page, scene: SceneId, hour: number, minute = 0) {
  await page.clock.setFixedTime(new Date(2026, 11, 22, hour, minute));
  const save: Save = JSON.parse(fixture());
  save.location = { sceneId: scene, unlockedLakes: ['lake_eco'] };
  await openRaw(page, JSON.stringify(save));
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

/** Màu trung bình của dải trời trên cùng. */
const skyColor = (page: Page) =>
  page.locator('#scene').evaluate((c: HTMLCanvasElement) => {
    const data = c.getContext('2d')!.getImageData(0, 0, c.width, Math.floor(c.height * 0.04)).data;
    const sum = [0, 0, 0];
    for (let i = 0; i < data.length; i += 4) for (let k = 0; k < 3; k++) sum[k]! += data[i + k]!;
    const [r, g, b] = sum.map((v) => v / (data.length / 4)) as [number, number, number];
    return { light: (r + g + b) / 3, warmth: r - b };
  });

test('TC-T26.1: trời đổi theo giờ máy — bình minh, ban ngày, hoàng hôn, đêm', async ({ page }) => {
  const seen = [];
  for (const [hour, minute] of [[6, 0], [12, 0], [17, 30], [22, 0]] as const) {
    await at(page, 'lake_eco', hour, minute);
    seen.push(await skyColor(page));
  }
  const [dawn, noon, evening, night] = seen as [(typeof seen)[0], (typeof seen)[0], (typeof seen)[0], (typeof seen)[0]];
  expect(dawn.warmth).toBeGreaterThan(noon.warmth + 40);
  expect(evening.warmth).toBeGreaterThan(noon.warmth + 60);
  expect(night.light).toBeLessThan(noon.light / 2);
});

test('AC-FR30.2: đang đứng ở hồ, giờ chạy tiếp thì trời tối dần mà không tải lại', async ({ page }) => {
  await at(page, 'lake_eco', 18, 10);
  await page.evaluate(() => Object.assign(window, { __stay: true }));
  const light = [(await skyColor(page)).light];
  for (const minute of [45, 80]) {
    await page.clock.setFixedTime(new Date(2026, 11, 22, 18, minute));
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    light.push((await skyColor(page)).light);
  }
  expect(light[1]!).toBeLessThan(light[0]! - 10);
  expect(light[2]!).toBeLessThan(light[1]! - 10);
  expect(await page.evaluate(() => (window as any).__stay)).toBe(true);
});

interface Box { text: string; x: number; y: number; w: number; h: number }

for (const scene of ['village', 'lake_eco', 'lake_deep', 'lake_moon'] as const)
  test(`TC-T26.6: ${scene} — tên đủ tương phản ở bốn thời điểm`, async ({ page }) => {
    for (const [hour, minute] of [[6, 0], [12, 0], [17, 30], [22, 0]] as const) {
      await at(page, scene, hour, minute);
      const names = [...SCENES[scene].npcs.map((n) => n.name), (JSON.parse(fixture()) as Save).profile.name];
      const measured = await page.evaluate((names) => {
        const c = document.querySelector<HTMLCanvasElement>('#scene')!;
        const k = c.width / 960;
        const lum = (r: number, g: number, b: number) => {
          const [x, y, z] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
          return 0.2126 * x! + 0.7152 * y! + 0.0722 * z!;
        };
        return ((window as any).__gameTest.labels() as Box[])
          .filter((l) => names.includes(l.text))
          .map((l) => {
            const data = c.getContext('2d')!.getImageData(l.x * k, l.y * k, l.w * k, l.h * k).data;
            const all: number[] = [];
            let ink = 0;
            for (let i = 0; i < data.length; i += 4) {
              const [r, g, b] = [data[i]!, data[i + 1]!, data[i + 2]!];
              all.push(lum(r, g, b));
              // đúng màu chữ (trắng hoặc vàng), không bị lớp trời nhuộm
              if (r > 250 && g > 220) ink++;
            }
            all.sort((a, b) => a - b);
            // nền ngay sau chữ là viền tối: lấy điểm ở một phần tư tối nhất
            const behind = all[Math.floor(all.length / 4)]!;
            return { text: l.text, ink, ratio: (lum(255, 227, 77) + 0.05) / (behind + 0.05) };
          });
      }, names);
      expect(measured).toHaveLength(names.length);
      for (const m of measured) {
        expect(m.ink, `${m.text} ${hour}h có chữ`).toBeGreaterThan(10);
        // chữ vàng tối hơn chữ trắng, đạt với vàng thì trắng cũng đạt
        expect(m.ratio, `${m.text} ${hour}h`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
