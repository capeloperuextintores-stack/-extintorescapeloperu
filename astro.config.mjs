// @ts-check
import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Fecha de cada artículo para el mapa del sitio.
const guias = 'src/content/blog';
const fechas = new Map(
  readdirSync(guias)
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      const d = JSON.parse(readFileSync(`${guias}/${f}`, 'utf8'));
      return [`/blog/${f.slice(0, -5)}/`, d.actualizado || d.fecha];
    }),
);

// La lista cambia cuando cambia una guía.
fechas.set('/blog/', [...fechas.values()].sort().at(-1));

export default defineConfig({
  site: 'https://www.extintorescapeloperu.com.pe',
  trailingSlash: 'always',
  integrations: [sitemap({ 
    filter: (url) => !/\/(admin|404)\//.test(url),
    serialize: (p) => {
      const lastmod = fechas.get(new URL(p.url).pathname);
      return lastmod ? { ...p, lastmod } : p;
    },
  })],

  vite: {
    plugins: [tailwindcss()],
  },
});
