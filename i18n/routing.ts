import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  // A list of all locales that are supported
  locales: ['en', 'jp'],

  // Used when no locale matches
  defaultLocale: 'en',

  // Don't use locale prefixes in URLs (keep URLs clean like /about instead of /en/about)
  localePrefix: 'as-needed',

  // NEXT_LOCALE は HTTPS でだけ送る（ローカルの http では付けない）
  localeCookie: { secure: process.env.NODE_ENV === 'production' },
});

// Lightweight wrappers around Next.js' navigation APIs
// that will consider the routing configuration
export const { Link, redirect, usePathname, useRouter } = createNavigation(routing);

