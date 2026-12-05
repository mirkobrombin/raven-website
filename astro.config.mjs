import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import alerts from './src/lib/alerts.mjs';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://useraven.org',
  trailingSlash: 'always',
  markdown: { processor: satteri({ mdastPlugins: [alerts] }), shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } } },
  devToolbar: { enabled: false },
  redirects: {
    '/docs/installation/': '/docs/get-started/installation/',
    '/docs/quick-start/': '/docs/get-started/first-application/',
    '/docs/prefixes/': '/docs/run-apps/prefixes/',
    '/docs/graphics/': '/docs/run-apps/graphics/',
    '/docs/compatibility/': '/docs/run-apps/compatibility/',
    '/docs/troubleshooting/': '/docs/run-apps/troubleshooting/',
    '/docs/command-line/': '/docs/reference/command-line/',
    '/docs/benchmarks/': '/docs/reference/benchmarks/',
    '/docs/development/': '/docs/contribute/',
  },
  server: { host: '0.0.0.0', port: 9284 },
});
