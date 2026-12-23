import { defineConfig, devices } from '@playwright/test';
import { GATE_PASSWORD, GATE_URL, PROD_URL, TEST_URL } from './tests/setup.ts';

const preview = (dir: string, url: string) => ({
  command: `npx vite preview --outDir ${dir} --host 127.0.0.1 --port ${new URL(url).port} --strictPort --bypass-lock`,
  url,
});

/** Đo số khung mỗi giây thì chạy một mình, có cửa sổ (`npm run test:fps`). */
const fps = !!process.env.FPS;

export default defineConfig({
  testDir: 'tests/e2e',
  ...(fps ? { testMatch: '**/performance.spec.ts', workers: 1 } : { testIgnore: '**/performance.spec.ts' }),
  fullyParallel: true,
  timeout: 15_000,
  use: { headless: !fps, baseURL: TEST_URL, actionTimeout: 5_000, viewport: { width: 1366, height: 768 } },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1366, height: 768 } } },
  ],
  webServer: [
    preview('dist', PROD_URL),
    preview('dist-test', TEST_URL),
    { command: `node scripts/serve-with-middleware.mjs dist ${new URL(GATE_URL).port}`, url: GATE_URL, env: { SITE_PASSWORD: GATE_PASSWORD } },
  ],
});
