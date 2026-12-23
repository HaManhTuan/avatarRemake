import type { Page } from '@playwright/test';
import { SCENES } from '../../src/core/data/scenes.ts';
import type { Save, SceneId } from '../../src/core/save.ts';
import { FISH } from '../../src/core/data/fish.ts';
import type { Arrow, Point } from '../../src/core/types.ts';
import { nearSpot } from '../../src/core/world.ts';
import { expect, PROD_URL, test } from '../setup.ts';
import { ARROW_KEYS, click, fixture, openRaw, ready, saved, settled, view } from './helpers.ts';

test.describe.configure({ timeout: 60_000 });

/** Một chỗ câu đi tới được ở mỗi hồ. */
const SPOTS = { lake_eco: { x: 240, y: 143 }, lake_deep: { x: 240, y: 106 }, lake_moon: { x: 240, y: 209 } };

async function open(page: Page, scene: SceneId, change: (s: Save) => void = () => {}) {
  const save: Save = JSON.parse(fixture());
  save.location = { sceneId: scene, unlockedLakes: ['lake_eco'] };
  save.equipment.selectedBaitId = 'rice';
  save.equipment.baits.rice = 10;
  save.basket = [];
  change(save);
  await openRaw(page, JSON.stringify(save));
}
async function walkTo(page: Page, { x, y }: Point) {
  await click(page, x, y);
  await settled(page);
}
const primary = (page: Page) => page.locator('.action-bar .cast');
const num = (n: number) => new Intl.NumberFormat('vi-VN').format(n);
const phase = (page: Page) => expect.poll(async () => (await view(page)).phase, { timeout: 15_000 });

test('TC-T6.1, TC-T6.13: Space quăng câu, trừ mồi; F5 khi đang chờ thì lượt bị hủy, không mất thêm', async ({ page }) => {
  await open(page, 'lake_eco');
  await walkTo(page, SPOTS.lake_eco);
  await expect(primary(page)).toBeEnabled();
  await page.keyboard.press('Space');
  await phase(page).toBe('waiting');
  await page.keyboard.press('Space');
  expect(await view(page)).toMatchObject({ phase: 'waiting', hud: { baitCount: 9 } });
  await page.reload();
  await page.waitForSelector(ready);
  expect(await view(page)).toMatchObject({ phase: 'free', float: null, hud: { baitCount: 9, durability: 41, stamina: 64, hunger: 71 } });
  expect((await saved(page)).equipment.baits.rice).toBe(9);
});

test('bấm nút quăng, thấy cá cắn thì bấm Giật; không giật thì cá chạy', async ({ page }) => {
  await open(page, 'lake_eco');
  await walkTo(page, SPOTS.lake_eco);
  await primary(page).click();
  await expect(primary(page)).toBeDisabled();
  // đang chờ thì chỉ có hiệu ứng, không hiện chữ
  await expect(primary(page).locator('.loader i').first()).toBeVisible();
  await expect(primary(page)).toHaveAccessibleName('Đang chờ cá');
  await expect(primary(page)).toContainText('Giật!', { timeout: 10_000 });
  await expect(primary(page)).toContainText('Cá chạy mất rồi', { timeout: 10_000 });
  await phase(page).toBe('free');
  expect((await view(page)).hud).toMatchObject({ baitCount: 9, durability: 40, stamina: 60, hunger: 68, basketCount: 0 });
  await primary(page).click();
  await expect(primary(page)).toContainText('Giật!', { timeout: 10_000 });
  await page.keyboard.press('Space');
  await phase(page).toBe('qte');
});

for (const [scene, hint] of [
  ['village', 'Ra bến xe để tới hồ'],
  ['lake_eco', 'Ra sát mép nước hoặc lên cầu'],
  ['lake_deep', 'Ra mũi đá để câu'],
  ['lake_moon', 'Ra sát mép nước để câu'],
] as const)
  test(`TC-T6.6, TC-T6.16: ${scene} ngoài chỗ câu thì nút mờ, có gợi ý, Space không mất mồi`, async ({ page }) => {
    await open(page, scene);
    await expect(primary(page)).toBeDisabled();
    await expect(primary(page)).toContainText(hint);
    await page.keyboard.press('Space');
    expect(await view(page)).toMatchObject({ phase: 'free', hud: { baitCount: 10 } });
  });

for (const [name, change, text] of [
  ['TC-T6.2 giỏ đầy', (s: Save) => (s.basket = Array(20).fill({ speciesId: 'ca_chep', weight: 1.65, value: 60 })), 'Giỏ đầy, bán cho Thương Lái'],
  ['TC-T6.3 cần gãy', (s: Save) => (s.equipment.rods[s.equipment.equippedRodId] = 0), 'Cần gãy, sửa ở Lão Ngư'],
  ['TC-T6.4 hết thể lực', (s: Save) => (s.stats.stamina = 0), 'Hết sức: ăn uống hoặc ngồi nghỉ'],
  ['TC-T6.7 hết mồi đang chọn', (s: Save) => ((s.equipment.selectedBaitId = 'worm'), (s.equipment.baits.worm = 0)), 'Hết mồi: đổi mồi hoặc mua thêm'],
] as const)
  test(`${name}: nút ghi lý do, Space không quăng`, async ({ page }) => {
    await open(page, 'lake_eco', change);
    await walkTo(page, SPOTS.lake_eco);
    await expect(primary(page)).toContainText(text);
    const before = await saved(page);
    await page.keyboard.press('Space');
    expect((await view(page)).phase).toBe('free');
    expect(await saved(page)).toEqual(before);
  });

test('TC-T6.5: độ no 0 vẫn quăng được', async ({ page }) => {
  await open(page, 'lake_eco', (s) => (s.stats.hunger = 0));
  await walkTo(page, SPOTS.lake_eco);
  await page.keyboard.press('Space');
  await phase(page).toBe('waiting');
});

/** Màu quanh phao trên canvas: có điểm đỏ của phao và điểm trắng sáng. */
const floatColors = (page: Page) =>
  page.evaluate(() => {
    const { float } = (window as any).__gameTest.view();
    const c = document.querySelector<HTMLCanvasElement>('#scene')!;
    const k = c.width / 480;
    const data = c.getContext('2d')!.getImageData((float.x - 4) * k, (float.y - 4) * k, 8 * k, 8 * k).data;
    let red = 0;
    let white = 0;
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b] = [data[i]!, data[i + 1]!, data[i + 2]!];
      if (r > 220 && g < 130 && b < 120) red++;
      if (r > 235 && g > 235 && b > 235) white++;
    }
    return { red, white };
  });

for (const scene of ['lake_eco', 'lake_deep', 'lake_moon'] as const)
  test(`TC-T6.15, TC-T6.19: ${scene} quăng lúc 22:00, phao rơi xuống nước và sáng rõ`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 11, 22, 22, 0));
    await open(page, scene);
    await walkTo(page, SPOTS[scene]);
    await page.keyboard.press('Space');
    await phase(page).toBe('waiting');
    const { float, player } = await view(page);
    expect(float.x < player.x ? 'left' : 'right').toBe(player.facing);
    const { pond } = SCENES[scene].lake!;
    expect(float.x > pond.x0 && float.x < pond.x1 && float.y > pond.y0 && float.y < pond.y1).toBe(true);
    // chờ người xoay xong rồi đo
    await page.waitForTimeout(400);
    const { red, white } = await floatColors(page);
    expect(red).toBeGreaterThan(3);
    expect(white).toBeGreaterThan(3);
    await page.screenshot({ path: `test-results/fishing-${scene}.png` });
  });

test('TC-T6.16: đứng xa mép nước thì mặt nước cạnh chỗ câu gần nhất gợn sóng', async ({ page }) => {
  await open(page, 'lake_eco');
  /** Có elip nào được vẽ quanh điểm này trong hai khung hình tới không. */
  const rippling = ({ x, y }: Point) =>
    page.evaluate(
      async ({ x, y }) => {
        const real = CanvasRenderingContext2D.prototype.ellipse;
        let seen = false;
        CanvasRenderingContext2D.prototype.ellipse = function (...args) {
          if (Math.hypot(args[0] - x * 2, args[1] - y * 2) < 1) seen = true;
          return real.apply(this, args);
        };
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        CanvasRenderingContext2D.prototype.ellipse = real;
        return seen;
      },
      { x, y },
    );
  const { water } = nearSpot(SCENES.lake_eco, (await view(page)).player);
  expect(await rippling(water)).toBe(true);
  // click vào gợn sóng là đi tới chỗ quăng được
  await walkTo(page, water);
  await expect(primary(page)).toBeEnabled();
  expect(await rippling(water)).toBe(false);
});

test('đang đi thì nút chỉ hiện hiệu ứng thay cho chữ', async ({ page }) => {
  await open(page, 'lake_eco');
  await click(page, 240, 143);
  await expect(primary(page).locator('.loader')).toBeVisible();
  await expect(primary(page)).toBeDisabled();
  await settled(page);
  await expect(primary(page).locator('.loader')).toBeHidden();
  await expect(primary(page)).toContainText('Quăng câu');
});

const WASD = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' } as const;
const BUTTONS = { up: 'Lên', down: 'Xuống', left: 'Trái', right: 'Phải' } as const;
const qtePanel = (page: Page) => page.getByRole('region', { name: 'Kéo cá' });

/** Quăng, chờ cá rồi giật, trả về chuỗi phím. */
async function hookOne(page: Page): Promise<Arrow[]> {
  await phase(page).toBe('free');
  await page.keyboard.press('Space');
  await phase(page).toBe('bite');
  await page.keyboard.press('Space');
  await phase(page).toBe('qte');
  await expect(qtePanel(page)).toBeVisible();
  return (await view(page)).qte.keys;
}

test('TC-T7.17, TC-T7.18: chơi trọn một lượt bằng phím rồi một lượt bằng nút', async ({ page }) => {
  await open(page, 'lake_eco');
  await walkTo(page, SPOTS.lake_eco);
  let keys = await hookOne(page);
  // xen mũi tên và WASD
  for (const [i, key] of keys.entries()) await page.keyboard.press(i % 2 ? WASD[key] : ARROW_KEYS[key]);
  await expect(qtePanel(page)).toHaveCount(0);
  const first = (await view(page)).basket[0];
  const species = FISH.find((f) => f.id === first.speciesId)!;
  const notice = page.locator('.catch');
  await expect(notice).toContainText(species.name);
  await expect(notice).toContainText(`${num(first.weight)} kg`);
  await expect(notice).toContainText(`${num(first.value)} Xu`);
  expect((await saved(page)).basket).toEqual([first]);

  keys = await hookOne(page);
  await expect(notice).toHaveCount(0);
  for (const key of keys) await page.getByRole('button', { name: BUTTONS[key], exact: true }).click();
  await expect.poll(async () => (await view(page)).basket.length).toBe(2);
});

test('bấm sai 3 lần thì cá tuột, giỏ không đổi', async ({ page }) => {
  await open(page, 'lake_eco');
  await walkTo(page, SPOTS.lake_eco);
  const [first] = await hookOne(page);
  const wrong = first === 'up' ? 'ArrowDown' : 'ArrowUp';
  await page.keyboard.press(wrong);
  await expect(qtePanel(page)).toContainText('Còn 1 lần sai');
  await page.keyboard.press(wrong);
  await page.keyboard.press(wrong);
  await expect(primary(page)).toContainText('Cá tuột mất');
  expect(await view(page)).toMatchObject({ basket: [], stats: { totalMissed: 3 } });
});

test('TC-T7.16: F5 khi đang QTE thì lượt bị hủy, không mất thêm', async ({ page }) => {
  await open(page, 'lake_eco');
  await walkTo(page, SPOTS.lake_eco);
  await hookOne(page);
  await page.reload();
  await page.waitForSelector(ready);
  await expect(qtePanel(page)).toHaveCount(0);
  expect(await view(page)).toMatchObject({ phase: 'free', hud: { baitCount: 9, durability: 41, stamina: 64, hunger: 71 } });
});

// cao nhất, thấp nhất và hai phía của y = 160. Mỗi chỗ một trang riêng: game đang mở sẽ ghi đè bản lưu khi tải lại.
const PLACES = [
  ['lake_deep', { x: 240, y: 105 }],
  ['lake_deep', { x: 193, y: 196 }],
  ['lake_deep', { x: 287, y: 196 }],
  ['lake_eco', { x: 120, y: 149 }],
  ['lake_eco', { x: 83, y: 105 }],
  ['lake_eco', { x: 83, y: 186 }],
  ['lake_eco', { x: 397, y: 186 }],
  ['lake_moon', { x: 240, y: 85 }],
  ['lake_moon', { x: 240, y: 209 }],
] as const;
// khi đói hoặc mệt bảng có thêm dòng cảnh báo
for (const tired of [false, true])
  for (const [scene, at] of PLACES)
    test(`TC-T7.23${tired ? ' khi đói/mệt' : ''}: ${scene} ${at.x},${at.y} — bảng phím không che mặt và tên`, async ({ page }) => {
      await open(page, scene, (s) => ((s.profile.name = 'MMMMMMMMMMMM'), tired && (s.stats.stamina = 20)));
      await walkTo(page, at);
      await hookOne(page);
      await expect(qtePanel(page).locator('.qte-warning')).toBeVisible({ visible: tired });
      const panel = (await qtePanel(page).boundingBox())!;
      const canvas = (await page.locator('#scene').boundingBox())!;
      const k = canvas.width / 960;
      const { player } = await view(page);
      const size = 0.98;
      // từ đỉnh chữ tên tới cằm
      const top = canvas.y + (player.y * 2 - 128 * size - 12) * k;
      const bottom = canvas.y + (player.y * 2 - 40 * size) * k;
      expect(panel.y >= bottom || panel.y + panel.height <= top).toBe(true);
      expect(panel.height / k).toBeLessThanOrEqual(162);
    });

test('TC-T8.12: thể lực 20 vào QTE thì thấy câu cảnh báo và bong bóng 💧', async ({ page }) => {
  await open(page, 'lake_eco', (s) => (s.stats.stamina = 20));
  await walkTo(page, SPOTS.lake_eco);
  await hookOne(page);
  await expect(qtePanel(page).getByText('Bạn đang đói/mệt – thao tác lên/xuống bị chậm!')).toBeVisible();
  expect(await view(page)).toMatchObject({ mood: { expression: 'TIRED_HUNGRY', bubble: 'water' }, qte: { slowed: true } });
  // bong bóng được vẽ thật trên canvas, không chỉ có trong trạng thái
  const drawn = () => page.evaluate(() => (window as any).__gameTest.labels().map((l: { text: string }) => l.text));
  await expect.poll(drawn).toContain('water');
});

test('bản lưu mẫu cho chơi thử: bản test nạp được hai mẫu, mỗi mẫu 50 mồi', async ({ page }) => {
  for (const [mau, stat] of [['thuong', 100], ['met', 20]] as const) {
    await page.goto(`/?mau=${mau}`);
    await page.waitForSelector(ready);
    expect(await view(page)).toMatchObject({ phase: 'free', hud: { stamina: stat, hunger: stat, baitCount: 50 } });
  }
});

test('TC-T8.13: bản build thật bỏ qua tham số chọn bản lưu mẫu', async ({ page }) => {
  await page.goto(`${PROD_URL}?mau=met`);
  await page.waitForSelector(ready);
  await expect(page.getByLabel('Tên nhân vật')).toBeVisible();
  expect(await saved(page)).toBeNull();
});

test('TC-T9.3 (AC-FR28.3): đang đi và đang chờ cá thì nút chính chỉ có hiệu ứng, chữ dành cho trình đọc màn hình', async ({ page }) => {
  await open(page, 'lake_eco');
  const { x, y } = SPOTS.lake_eco;
  await click(page, x, y);
  const loading = async (kind: 'walk' | 'wait', spoken: string) => {
    await expect(primary(page)).toHaveAttribute('data-loading', kind);
    await expect(primary(page)).toHaveAccessibleName(spoken);
    await expect(primary(page).getByText(spoken)).toHaveClass('sr-only');
  };
  await loading('walk', 'Đang đi');
  await settled(page);
  await page.keyboard.press('Space');
  await loading('wait', 'Đang chờ cá');
});
