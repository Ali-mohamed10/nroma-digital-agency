// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: 'https://nroma.co',
  trailingSlash: 'ignore',
  adapter: vercel(),
  redirects: {
    '/': '/ar/',
    '/dashboard': '/ar/dashboard/',
    '/dashboard/login': '/ar/dashboard/login/',
    '/dashboard/logout': '/ar/dashboard/logout/',
  },
  integrations: [
    sitemap({
      filter: (page) =>
        page !== 'https://nroma.co/' &&
        page !== 'https://nroma.co' &&
        !page.includes('/dashboard') &&
        !page.includes('/api/'),
      i18n: {
        defaultLocale: 'ar',
        locales: {
          ar: 'ar',
          en: 'en',
        },
      },
    }),
  ],
  i18n: {
    defaultLocale: 'ar',
    locales: ['ar', 'en'],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['intl-tel-input/intlTelInputWithUtils', 'intl-tel-input/locale'],
    },
  },
});
