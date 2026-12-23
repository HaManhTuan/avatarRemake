import { expect, test } from '../setup.ts';
import { fixture, openRaw, settled, view } from './helpers.ts';

const scroll = () => {
  const d = document.documentElement;
  return { x: d.scrollWidth > d.clientWidth, y: d.scrollHeight > d.clientHeight };
};

for (const [width, height, scale] of [[1366, 768, 1.324], [1920, 950, 1.638], [2560, 1440, 2]] as const)
  test(`TC-T16.5, TC-T23.9 (AC-FR26.1, AC-FR26.3): cửa sổ ${width}x${height} phóng ${scale} lần, ở giữa, click trúng chỗ`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const save = JSON.parse(fixture());
    save.location.sceneId = 'village';
    await openRaw(page, JSON.stringify(save));
    const box = (await page.locator('#frame').boundingBox())!;
    expect(box.width / 960).toBeCloseTo(scale, 2);
    expect(box.width / box.height).toBeCloseTo(960 / 580, 2);
    expect(Math.abs(box.x - (width - box.width) / 2)).toBeLessThanOrEqual(1);
    expect(Math.abs(box.y - (height - box.height) / 2)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(scroll)).toEqual({ x: false, y: false });
    const to = { x: 300, y: 195 };
    const scene = (await page.locator('#scene').boundingBox())!;
    await page.mouse.click(scene.x + (to.x / 480) * scene.width, scene.y + (to.y / 240) * scene.height);
    await settled(page);
    const { player } = await view(page);
    expect(Math.hypot(player.x - to.x, player.y - to.y)).toBeLessThan(1);
  });

test('TC-T1.2: cửa sổ nhỏ thì khung giữ nguyên và cuộn được tới mọi góc', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 400 });
  await page.goto('/');
  expect(await page.locator('#frame').boundingBox()).toEqual({ x: 0, y: 0, width: 960, height: 580 });
  expect(await page.evaluate(scroll)).toEqual({ x: true, y: true });
});
