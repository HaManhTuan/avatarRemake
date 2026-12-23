import { test as base, expect } from '@playwright/test';

/** Bản build thật và bản build test (có cổng đặt hạt giống). */
export const PROD_URL = 'http://127.0.0.1:4317/';
export const TEST_URL = 'http://127.0.0.1:4318/';

/** Bản build thật sau cổng mật khẩu, y như trên Cloudflare. Mật khẩu này chỉ dùng cho test. */
export const GATE_URL = 'http://127.0.0.1:4319/';
export const GATE_PASSWORD = 'mat-khau-chi-de-test';

/** Đúng nguyên văn chính sách ở DESIGN, Security design. */
export const CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

/** Mọi e2e trượt khi trang có lỗi console, trừ test cố tình gây lỗi. */
export const test = base.extend<{ allowErrors: boolean; consoleGuard: void }>({
  allowErrors: [false, { option: true }],
  consoleGuard: [
    async ({ page, allowErrors }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      await use();
      if (!allowErrors) expect(errors, 'lỗi console').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
