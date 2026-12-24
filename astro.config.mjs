// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://www.extintorescapeloperu.com.pe',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (url) => !/\/(admin|404)\//.test(url) })],

  vite: {
    plugins: [tailwindcss()],
  },
});
