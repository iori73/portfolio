import createNextIntlPlugin from 'next-intl/plugin';
import { buildCsp } from './src/lib/csp.mjs';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

let userConfig = undefined
try {
  userConfig = await import('./v0-user-next.config')
} catch (e) {
  // ignore error
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    // Kept unoptimized on purpose: all served assets are pre-converted to
    // WebP (q82, ≤2000px, ~10MB total site-wide), so the marginal payload
    // win from Vercel's on-the-fly optimizer is small — and enabling it would
    // meter every image against the account's transformation quota. Revisit
    // only if we add large/uncontrolled user-supplied imagery.
    unoptimized: true,
  },
  experimental: {
    webpackBuildWorker: true,
    parallelServerBuildTraces: true,
    parallelServerCompiles: true,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
      {
        // ページの CSP は nonce つきで proxy.ts が付ける。ここは proxy.ts の matcher が
        // 外している URL だけ（headers() は proxy の同じヘッダーを上書きするので、重ねない）。
        // matcher を変えたら、ここも合わせる。
        source: '/((?:api|print|preview|_next|_vercel).*|.*\\..*)',
        headers: [{ key: 'Content-Security-Policy', value: buildCsp() }],
      },
    ];
  },
}

mergeConfig(nextConfig, userConfig)

function mergeConfig(nextConfig, userConfig) {
  if (!userConfig) {
    return
  }

  for (const key in userConfig) {
    if (
      typeof nextConfig[key] === 'object' &&
      !Array.isArray(nextConfig[key])
    ) {
      nextConfig[key] = {
        ...nextConfig[key],
        ...userConfig[key],
      }
    } else {
      nextConfig[key] = userConfig[key]
    }
  }
}

export default withNextIntl(nextConfig)
