import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { SITE } from './src/site.config.ts';

export default defineConfig({
  site: SITE.url.startsWith('http') ? SITE.url : undefined,
  output: 'static',
  integrations: [mdx()],
  trailingSlash: 'ignore',
});
