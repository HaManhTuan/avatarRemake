import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { createSiteServer } from '../../scripts/serve-with-middleware.mjs';

const root = mkdtempSync(join(tmpdir(), 'cau-ca-'));
const server = createSiteServer(join(root, 'dist'), 'mat-khau-thu-123');
let url = '';
beforeAll(async () => {
  mkdirSync(join(root, 'dist/assets'), { recursive: true });
  writeFileSync(join(root, 'dist/index.html'), '<h1>Trang mẫu</h1>');
  writeFileSync(join(root, 'dist/assets/a.js'), 'export {};');
  writeFileSync(join(root, 'bi-mat.txt'), 'ngoài thư mục');
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.close();
  rmSync(root, { recursive: true });
});
const headers = { authorization: `Basic ${btoa('ban:mat-khau-thu-123')}` };

test('TC-T22.5: trang chủ không mật khẩu thì 401, đúng mật khẩu thì 200', async () => {
  expect((await fetch(url)).status).toBe(401);
  const page = await fetch(url, { headers });
  expect([page.status, await page.text(), page.headers.get('content-type')]).toEqual([200, '<h1>Trang mẫu</h1>', 'text/html; charset=utf-8']);
  const js = await fetch(`${url}/assets/a.js`, { headers });
  expect([js.status, js.headers.get('content-type')]).toEqual([200, 'text/javascript; charset=utf-8']);
  expect(js.headers.get('content-security-policy')).toContain("default-src 'none'");
  expect((await fetch(`${url}/khong-co.js`, { headers })).status).toBe(404);
});

test('không đọc được file ngoài thư mục đang phục vụ', async () => {
  // `fetch` tự gọn `..`, nên gửi thẳng đường dẫn thô
  const { port } = server.address() as AddressInfo;
  for (const path of ['/../bi-mat.txt', '/%2e%2e/bi-mat.txt', '/assets/..%2f..%2fbi-mat.txt', '/%E0%A4%A']) {
    const status = await new Promise((done) => request({ port, host: '127.0.0.1', path, headers }, (res) => (res.resume(), done(res.statusCode))).end());
    expect(status, path).toBe(404);
  }
});
