import type { Save } from '../../src/core/save.ts';
import { expect, test } from '../setup.ts';
import { click, fixture, openRaw } from './helpers.ts';

// Chạy riêng bằng `npm run test:fps`, có cửa sổ thật; chạy chung với bộ e2e thì số đo không đáng tin.
// khung phóng 1,63 lần
test.use({ viewport: { width: 1920, height: 950 } });

test('TC-T26.7: đo số khung mỗi giây khi đi lại ở Hồ Tròn lúc 18:45', async ({ page }) => {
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

test('TC-T23.2 (NFR1), TC-T7.21: câu 60 giây ở Hồ Tròn lúc 18:45, từ 58 FPS, 95% khung dưới 20 ms', async ({ page }) => {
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
      new Promise<{ fps: number; p95: number; frames: number; turns: Record<string, number> }>((done) => {
        const gaps: number[] = [];
        let start = 0;
        let last = 0;
        let before = '';
        const turns: Record<string, number> = {};
        const tick = (now: number) => {
          if (last) gaps.push(now - last);
          else start = now;
          last = now;
          // quăng liên tục; cá cắn thì giật để có cả bảng phím
          const { phase } = (window as any).__gameTest.view();
          if (phase !== before) turns[phase] = (turns[phase] ?? 0) + 1;
          before = phase;
          if (phase === 'free' || phase === 'bite') document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true }));
          if (now - start < 60_000) return void requestAnimationFrame(tick);
          gaps.sort((a, b) => a - b);
          done({ fps: (1000 * gaps.length) / gaps.reduce((a, b) => a + b, 0), p95: gaps[Math.floor(gaps.length * 0.95)]!, frames: gaps.length, turns });
        };
        requestAnimationFrame(tick);
      }),
  );
  console.log(`TC-T7.21: FPS trung bình ${result.fps.toFixed(1)}, phân vị 95 ${result.p95.toFixed(1)} ms, ${result.frames} khung, ${result.turns.qte} lần kéo cá`);
  // đo đúng lúc đang câu, không phải lúc đứng yên
  expect(result.turns.waiting).toBeGreaterThanOrEqual(3);
  expect(result.turns.qte).toBeGreaterThanOrEqual(2);
  expect(result.fps).toBeGreaterThanOrEqual(58);
  expect(result.p95).toBeLessThan(20);
});
