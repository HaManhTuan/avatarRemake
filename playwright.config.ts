import { defineConfig, devices } from '@playwright/test';
import { PROD_URL, TEST_URL } from './tests/setup.ts';

const preview = (dir: string, url: string) => ({
  command: `npx vite preview --outDir ${dir} --host 127.0.0.1 --port ${new URL(url).port} --strictPort --bypass-lock`,
  url,
});

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  timeout: 15_000,
  use: { baseURL: TEST_URL, actionTimeout: 5_000, viewport: { width: 1366, height: 768 } },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1366, height: 768 } } },
  ],
  webServer: [preview('dist', PROD_URL), preview('dist-test', TEST_URL)],
});
