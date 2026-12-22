import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';

test('TC-T1.5: src/core không dùng được kiểu của trình duyệt', () => {
  const r = spawnSync('npx', ['tsc', '-p', 'tests/fixtures/core-dom/tsconfig.json'], { encoding: 'utf8' });
  expect(r.status).not.toBe(0);
  expect(r.stdout).toMatch(/usesDom\.ts.*document/);
}, 30_000);
