/**
 * サイトの Content-Security-Policy の唯一の定義。
 *
 * - ページ（proxy.ts を通る URL）: リクエストごとの nonce つき。'unsafe-inline' なし。
 * - それ以外（api / print / preview / 静的ファイル）: next.config.mjs の headers() が nonce なしで付ける。
 *   nonce が無いので、Next のインラインスクリプトのために 'unsafe-inline' を残す。
 *
 * 'unsafe-eval' は dev（React の差分表示）だけ。
 * style-src の 'unsafe-inline' は style 属性（React の style={{}}）に必要。
 *
 * @param {string} [nonce]
 */
export function buildCsp(nonce) {
  const isDev = process.env.NODE_ENV !== 'production';
  return [
    "default-src 'self'",
    `script-src 'self' ${nonce ? `'nonce-${nonce}'` : "'unsafe-inline'"}${isDev ? " 'unsafe-eval'" : ''} https://va.vercel-scripts.com`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self' https://api.rss2json.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}
