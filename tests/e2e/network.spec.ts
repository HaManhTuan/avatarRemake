import type { Page } from '@playwright/test';
import { SCENES } from '../../src/core/data/scenes.ts';
import { CSP, expect, GATE_PASSWORD, GATE_URL, test } from '../setup.ts';
import { ARROW_KEYS, click, clickTarget, lakeSave, openRaw, ready, saved, ticketSave } from './helpers.ts';

// Bản build thật, sau cổng mật khẩu, y như người chơi gặp. Bản này không có `__gameTest` nên chỉ nhìn vào trang.
test.use({ baseURL: GATE_URL, httpCredentials: { username: 'ban', password: GATE_PASSWORD } });
test.describe.configure({ timeout: 60_000 });

const panel = (page: Page, name: string | RegExp) => page.getByRole('dialog', { name });
const primary = (page: Page) => page.locator('.cast');

test('TC-T23.1 (NFR4): chơi một lượt và mở mọi bảng: không lỗi CSP, không gọi ra tên miền khác', async ({ page }) => {
  const outside: string[] = [];
  const blocked: string[] = [];
  await page.exposeFunction('cspBlocked', (what: string) => blocked.push(what));
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation', (e) => (window as any).cspBlocked(`${e.violatedDirective} ${e.blockedURI}`)));
  page.on('request', (r) => new URL(r.url()).origin === new URL(GATE_URL).origin || outside.push(r.url()));
  const pages = page.waitForResponse((r) => r.url() === GATE_URL && r.status() === 200);
  await openRaw(page, lakeSave((s) => ((s.basket = []), (s.equipment.selectedBaitId = 'rice'), (s.stats = { stamina: 100, hunger: 100 }))));
  expect((await pages).headers()['content-security-policy']).toBe(CSP);

  await click(page, 240, 143);
  await expect(primary(page)).toContainText('Quăng câu');
  await expect(primary(page)).toBeEnabled({ timeout: 15_000 });
  await page.keyboard.press('Space');
  await expect(primary(page)).toContainText('Giật!', { timeout: 15_000 });
  await page.keyboard.press('Space');
  await expect(page.locator('.qte')).toBeVisible();
  const names = await page.locator('.qte-key .sr-only').allTextContents();
  const KEY: Record<string, string> = { Lên: ARROW_KEYS.up, Xuống: ARROW_KEYS.down, Trái: ARROW_KEYS.left, Phải: ARROW_KEYS.right };
  for (const name of names) await page.keyboard.press(KEY[name]!);
  await expect(page.locator('.catch')).toBeVisible();
  await expect.poll(async () => (await saved(page)).basket.length).toBe(1);
  await expect(primary(page)).toBeEnabled({ timeout: 10_000 });

  for (const [button, title] of [['Hành trang', 'Hành trang'], ['Nhiệm vụ', 'Nhiệm vụ hôm nay'], ['Đổi bộ đồ', 'Đổi bộ đồ'], ['Menu', 'Menu']] as const) {
    await page.getByRole('button', { name: button }).first().click();
    await expect(panel(page, title)).toBeVisible();
    await page.keyboard.press('Escape');
  }
  for (const [row, title] of [['Hướng dẫn', /^Hướng dẫn/], ['Thống kê', 'Thống kê'], ['Chơi lại từ đầu', 'Chơi lại từ đầu?']] as const) {
    await page.getByRole('button', { name: 'Menu' }).click();
    await panel(page, 'Menu').getByRole('listitem').filter({ hasText: row }).getByRole('button').click();
    await expect(panel(page, title)).toBeVisible();
    await page.keyboard.press('Escape');
  }
  const { npcs } = SCENES.lake_eco;
  for (const { id } of npcs) {
    await clickTarget(page, 'lake_eco', id);
    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 15_000 });
    await page.keyboard.press('Escape');
  }
  // về phố rồi mở bảng tuyến
  await clickTarget(page, 'lake_eco', 'bus_stop');
  await expect.poll(async () => (await saved(page)).location.sceneId, { timeout: 15_000 }).toBe('village');
  await clickTarget(page, 'village', 'bus_stop');
  await expect(panel(page, 'Bến xe buýt')).toBeVisible({ timeout: 15_000 });
  await page.keyboard.press('Escape');
  /** Rời game trước rồi mới xóa: lúc rời trang, game còn ghi bản lưu một lần nữa. */
  const noSave = async () => {
    await page.goto('/boot.js');
    await page.evaluate(() => localStorage.clear());
  };
  await noSave();
  await openRaw(page, ticketSave());
  await clickTarget(page, 'lake_deep', 'bus_stop');
  await expect(panel(page, 'Về phố?')).toBeVisible({ timeout: 15_000 });
  // màn tạo nhân vật
  await noSave();
  await page.goto('/');
  await expect(panel(page, 'Tạo nhân vật')).toBeVisible();
  expect(outside).toEqual([]);
  expect(blocked).toEqual([]);
});

test('TC-T23.3 (NFR2): mạng 10 Mbps, chưa có bộ nhớ đệm, chơi được trong 3 giây', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'chỉ Chromium cho bóp băng thông');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 10e6 / 8, uploadThroughput: 10e6 / 8 });
  const start = Date.now();
  await page.goto('/');
  await page.waitForSelector(ready);
  await expect(page.getByLabel('Tên nhân vật')).toBeFocused();
  const ms = Date.now() - start;
  console.log(`TC-T23.3: vào được game sau ${ms} ms`);
  expect(ms).toBeLessThan(3000);
});

test.describe('cố tình phạm CSP', () => {
  test.use({ allowErrors: true });
  test('bộ nghe lỗi CSP của test trên bắt được vi phạm ở cả hai trình duyệt', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector(ready);
    const seen = await page.evaluate(
      () =>
        new Promise<string>((done) => {
          document.addEventListener('securitypolicyviolation', (e) => done(e.violatedDirective));
          document.head.append(Object.assign(document.createElement('style'), { textContent: 'body { color: red }' }));
        }),
    );
    expect(seen).toContain('style-src');
  });
});
