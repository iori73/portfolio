import { NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { buildCsp } from './src/lib/csp.mjs';

const handleI18n = createMiddleware(routing);

// Next 16 renamed `middleware.ts` to `proxy.ts` and the export to `proxy`.
// The next-intl handler itself is unchanged (it still comes from next-intl/middleware).
export function proxy(request: NextRequest) {
  const csp = buildCsp(btoa(crypto.randomUUID()));

  // Next reads the nonce from the CSP on the *request* and puts it on its own
  // scripts; next-intl forwards the request headers to the page.
  const headers = new Headers(request.headers);
  headers.set('Content-Security-Policy', csp);

  const response = handleI18n(new NextRequest(request, { headers }));
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export const config = {
  // Match only internationalized pathnames
  // Skip all internal paths (_next), API routes, and static assets.
  // `print` is excluded so /print/<locale>/... resolves to app/print/ instead of
  // being rewritten into the [locale] tree (which would 404 via [...rest]).
  // The print tree passes its locale explicitly, so it needs no proxy.
  // `preview` (art-direction prototypes) is excluded for the same reason — it is
  // a single-locale, non-indexed tree living outside app/[locale]/.
  matcher: ['/((?!api|print|preview|_next|_vercel|.*\\..*).*)', '/']
};
