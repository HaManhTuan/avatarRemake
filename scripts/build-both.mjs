// Build song song bản thật (dist) và bản test (dist-test) trước khi chạy e2e.
import { spawn } from 'node:child_process';

const run = (script) =>
  new Promise((done) => spawn('npm', ['run', script, '--silent'], { stdio: 'inherit' }).on('exit', (code) => done(code ?? 1)));
const codes = await Promise.all([run('build'), run('build:test')]);
process.exit(codes.every((c) => c === 0) ? 0 : 1);
