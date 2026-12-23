import { execFileSync } from 'node:child_process';
import { defineConfig } from 'vitest/config';

/** Mã commit và ngày build. Cloudflare cho mã qua biến môi trường; không có git thì chỉ còn ngày. */
function buildName(): string {
  const day = new Date().toISOString().slice(0, 10);
  try {
    const commit = process.env.CF_PAGES_COMMIT_SHA ?? execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return `${commit.slice(0, 7)} ${day}`;
  } catch {
    return day;
  }
}

export default defineConfig(({ mode }) => ({
  // Quét định kỳ: máy phát triển có thể đã hết hạn mức inotify (ENOSPC).
  server: { watch: { usePolling: true, interval: 500 } },
  define: { 'import.meta.env.VITE_BUILD': JSON.stringify(buildName()) },
  // Trang xem mẫu hình chỉ có ở bản build test.
  build: { rolldownOptions: { input: mode === 'test' ? ['index.html', 'preview.html'] : ['index.html'] } },
  test: { include: ['tests/**/*.test.ts'], exclude: ['tests/e2e/**', 'tests/sim/**'] },
}));
