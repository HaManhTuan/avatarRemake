import type { Save } from '../../src/core/save.ts';
import { expect, test } from '../setup.ts';
import { click, fixture, openRaw } from './helpers.ts';

// khung phóng 1,63 lần
test.use({ viewport: { width: 1920, height: 950 } });

test('TC-T26.7: đo số khung mỗi giây khi đi lại ở Hồ Tròn lúc 18:45', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'chỉ đo trên một trình duyệt');
  test.setTimeout(60_000);
  await page.clock.setFixedTime(new Date(2026, 11, 22, 18, 45));
  const save: Save = JSON.parse(fixture());
  save.location.sceneId = 'lake_moon';
  await openRaw(page, JSON.stringify(save));
  await page.evaluate(() => {
    const gaps: number[] = [];
    let last = 0;
    const tick = (now: number) => {
      if (last) gaps.push(now - last);
      last = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    Object.assign(window, { __gaps: gaps });
  });
  // đi qua đi lại 30 giây
  for (let i = 0; i < 10; i++) {
    await click(page, i % 2 ? 150 : 310, 222);
    await page.waitForTimeout(3000);
  }
  const gaps = await page.evaluate(() => (window as any).__gaps as number[]);
  const sorted = [...gaps].sort((a, b) => a - b);
  const fps = (1000 * gaps.length) / gaps.reduce((a, b) => a + b, 0);
  const p95 = sorted[Math.floor(sorted.length * 0.95)]!;
  // chỉ báo số, chưa chặn ticket
  console.log(`TC-T26.7: FPS trung bình ${fps.toFixed(1)}, phân vị 95 ${p95.toFixed(1)} ms, ${gaps.length} khung`);
  expect(gaps.length).toBeGreaterThan(100);
});

test('TC-T7.21: đo số khung mỗi giây khi câu 60 giây ở Hồ Tròn lúc 18:45', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'chỉ đo trên một trình duyệt');
  test.setTimeout(120_000);
  // chỉ giả giờ trong ngày; đồng hồ đơn điệu vẫn chạy thật
  await page.clock.setFixedTime(new Date(2026, 11, 22, 18, 45));
  const save: Save = JSON.parse(fixture());
  save.location.sceneId = 'lake_moon';
  save.equipment.selectedBaitId = 'rice';
  save.equipment.baits.rice = 30;
  save.basket = [];
  await openRaw(page, JSON.stringify(save));
  await click(page, 240, 209);
  await page.waitForFunction(() => (window as any).__gameTest.view().phase === 'free');
  const result = await page.evaluate(
    () =>
      new Promise<{ fps: number; p95: number; frames: number }>((done) => {
        const gaps: number[] = [];
        let start = 0;
        let last = 0;
        const tick = (now: number) => {
          if (last) gaps.push(now - last);
          else start = now;
          last = now;
          // quăng liên tục; cá cắn thì giật để có cả bảng phím
          const { phase } = (window as any).__gameTest.view();
          if (phase === 'free' || phase === 'bite') document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true }));
          if (now - start < 60_000) return void requestAnimationFrame(tick);
          gaps.sort((a, b) => a - b);
          done({ fps: (1000 * gaps.length) / gaps.reduce((a, b) => a + b, 0), p95: gaps[Math.floor(gaps.length * 0.95)]!, frames: gaps.length });
        };
        requestAnimationFrame(tick);
      }),
  );
  console.log(`TC-T7.21: FPS trung bình ${result.fps.toFixed(1)}, phân vị 95 ${result.p95.toFixed(1)} ms, ${result.frames} khung`);
  expect(result.frames).toBeGreaterThan(100);
});
