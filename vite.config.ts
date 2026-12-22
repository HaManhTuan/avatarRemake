import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  // Quét định kỳ: máy phát triển có thể đã hết hạn mức inotify (ENOSPC).
  server: { watch: { usePolling: true, interval: 500 } },
  // Trang mẫu giao diện chỉ có ở bản build test.
  build: { rolldownOptions: { input: mode === 'test' ? ['index.html', 'ui-preview.html', 'preview.html'] : ['index.html'] } },
  test: { include: ['tests/**/*.test.ts'], exclude: ['tests/e2e/**', 'tests/sim/**'] },
}));
