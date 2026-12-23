import { expect, test, vi } from 'vitest';
import { onRequest } from '../../functions/_middleware.js';
import { CSP } from '../setup.ts';

const PASSWORD = 'mat-khau-thu-123';
const basic = (password: string, user = 'ban') => `Basic ${btoa(`${user}:${password}`)}`;
/** Gọi middleware như Cloudflare gọi. `next` là phần trả file tĩnh. */
async function call(options: { path?: string; auth?: string; password?: string | undefined; file?: Response } = {}) {
  const next = vi.fn(async () => options.file ?? new Response('nội dung', { status: 200, headers: { 'content-type': 'text/html', etag: '"a"' } }));
  const env = 'password' in options ? { SITE_PASSWORD: options.password } : { SITE_PASSWORD: PASSWORD };
  const request = new Request(`https://game.example${options.path ?? '/'}`, options.auth ? { headers: { authorization: options.auth } } : {});
  const response = await onRequest({ request, env, next });
  return { response, body: await response.text(), served: next.mock.calls.length };
}

test('TC-T22.1 (AC-FR27.1): đúng mật khẩu thì nhận được file, tên đăng nhập gì cũng được', async () => {
  for (const user of ['ban', '', 'ai do']) {
    const { response, body, served } = await call({ auth: basic(PASSWORD, user) });
    expect([response.status, body, served]).toEqual([200, 'nội dung', 1]);
  }
});

for (const path of ['/', '/assets/index-abc123.js', '/boot.js', '/khong-co'])
  test(`TC-T22.2 (AC-FR27.2): ${path} không có hoặc sai mật khẩu thì 401, không lộ nội dung`, async () => {
    const wrong = [undefined, basic('sai'), basic(''), basic(`${PASSWORD} `), basic(PASSWORD.toUpperCase()), `Bearer ${PASSWORD}`, 'Basic', 'Basic %%%', `Basic ${btoa(PASSWORD)}`, PASSWORD];
    for (const auth of wrong) {
      const { response, body, served } = await call({ path, ...(auth !== undefined && { auth }) });
      expect([response.status, served], String(auth)).toEqual([401, 0]);
      expect(response.headers.get('www-authenticate')).toMatch(/^Basic realm=/);
      expect(response.headers.get('cache-control')).toBe('no-store');
      expect(body).not.toContain('nội dung');
      expect(body).not.toContain(PASSWORD);
    }
  });

test('TC-T22.3: chưa đặt mật khẩu thì 503 cho mọi đường dẫn, kể cả khi gửi mật khẩu rỗng', async () => {
  for (const password of [undefined, ''])
    for (const path of ['/', '/assets/index-abc123.js'])
      for (const auth of [undefined, basic(''), basic('undefined')]) {
        const { response, served } = await call({ path, password, ...(auth && { auth }) });
        expect([response.status, served]).toEqual([503, 0]);
      }
});

test('TC-T22.4: trang và file JS đều kèm header bảo mật, header sẵn có được giữ', async () => {
  for (const type of ['text/html', 'text/javascript']) {
    const { response } = await call({ auth: basic(PASSWORD), file: new Response('x', { headers: { 'content-type': type, etag: '"a"' } }) });
    expect(response.headers.get('content-security-policy')).toBe(CSP);
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('referrer-policy')).toBe('no-referrer');
    expect(response.headers.get('content-type')).toBe(type);
    expect(response.headers.get('etag')).toBe('"a"');
  }
});

test('trả nguyên mã 304 và 404 của file tĩnh', async () => {
  for (const status of [304, 404]) expect((await call({ auth: basic(PASSWORD), file: new Response(null, { status }) })).response.status).toBe(status);
});

test('mật khẩu có dấu vẫn vào được, vì trình duyệt gửi theo UTF-8 như lời báo 401 yêu cầu', async () => {
  const auth = `Basic ${btoa(String.fromCharCode(...new TextEncoder().encode('ban:mật khẩu nhóm')))}`;
  expect((await call({ password: 'mật khẩu nhóm', auth })).response.status).toBe(200);
});

test('TC-T22.6 (AC-FR27.3): đổi mật khẩu thì mật khẩu cũ bị từ chối', async () => {
  expect((await call({ password: 'mat-khau-moi-456', auth: basic(PASSWORD) })).response.status).toBe(401);
  expect((await call({ password: 'mat-khau-moi-456', auth: basic('mat-khau-moi-456') })).response.status).toBe(200);
});
