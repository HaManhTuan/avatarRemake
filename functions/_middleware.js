// @ts-check
// Cổng mật khẩu chung (FR27). Cloudflare Pages chạy hàm này trước mọi file, kể cả file JS và CSS.
// Mật khẩu là biến bí mật SITE_PASSWORD trên Cloudflare; không bao giờ ghi vào đây hay vào log.

const SECURITY = {
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

/** @type {(status: number, text: string, headers?: Record<string, string>) => Response} */
const deny = (status, text, headers = {}) =>
  new Response(text, { status, headers: { ...SECURITY, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });

/**
 * Mật khẩu trong header Basic; tên đăng nhập gì cũng được. Header lạ hoặc hỏng thì `null`.
 * @param {string | null} header
 */
function passwordOf(header) {
  const encoded = /^Basic +(\S+)$/i.exec(header ?? '')?.[1];
  if (!encoded) return null;
  try {
    const text = new TextDecoder().decode(Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)));
    const colon = text.indexOf(':');
    return colon < 0 ? null : text.slice(colon + 1);
  } catch {
    return null;
  }
}

/**
 * So trên giá trị băm, để thời gian so không cho biết đã đoán đúng tới đâu.
 * @param {string} a
 * @param {string} b
 */
async function same(a, b) {
  const [x, y] = await Promise.all([a, b].map(async (text) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))));
  let diff = 0;
  for (let i = 0; i < 32; i++) diff |= Number(x?.[i]) ^ Number(y?.[i]);
  return diff === 0;
}

/** @param {{ request: Request, env: { SITE_PASSWORD?: string }, next: () => Promise<Response> }} context */
export async function onRequest({ request, env, next }) {
  // thiếu cấu hình thì đóng cửa, không bao giờ mở toang
  if (!env.SITE_PASSWORD) return deny(503, 'Game chưa mở cửa.');
  const password = passwordOf(request.headers.get('Authorization'));
  if (password === null || !(await same(password, env.SITE_PASSWORD))) return deny(401, 'Cần mật khẩu của nhóm để vào game.', { 'WWW-Authenticate': 'Basic realm="Khu Cau Ca", charset="UTF-8"' });
  const file = await next();
  const response = new Response(file.body, file);
  for (const [name, value] of Object.entries(SECURITY)) response.headers.set(name, value);
  return response;
}
