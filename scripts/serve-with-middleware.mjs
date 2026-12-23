// @ts-check
// Chạy một bản build sau đúng cổng mật khẩu của Cloudflare, ở máy cục bộ.
//   SITE_PASSWORD=... node scripts/serve-with-middleware.mjs dist 4319
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { onRequest } from '../functions/_middleware.js';

/** @type {Record<string, string>} */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };

/**
 * File tĩnh trong `root`; đường dẫn lạ hoặc trỏ ra ngoài thì 404.
 * @param {string} root
 * @param {string} path
 */
async function serveFile(root, path) {
  try {
    const file = resolve(root, `.${decodeURIComponent(path)}`, path.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(root + sep)) throw new Error('ngoài thư mục');
    const type = TYPES[extname(file)];
    return new Response(await readFile(file), { headers: { 'Content-Type': type ? `${type}; charset=utf-8` : 'application/octet-stream' } });
  } catch {
    return new Response('Không có trang này.', { status: 404 });
  }
}

/**
 * @param {string} dir
 * @param {string | undefined} password
 */
export function createSiteServer(dir, password) {
  const root = resolve(dir);
  return createServer(async (req, res) => {
    const path = (req.url ?? '/').split('?')[0] ?? '/';
    const { authorization } = req.headers;
    const request = new Request('http://localhost/', { headers: authorization ? { authorization } : {} });
    const response = await onRequest({ request, env: { SITE_PASSWORD: password }, next: () => serveFile(root, path) });
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [dir = 'dist', port = '4319'] = process.argv.slice(2);
  createSiteServer(dir, process.env.SITE_PASSWORD).listen(Number(port), '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/ phục vụ ${dir}`));
}
