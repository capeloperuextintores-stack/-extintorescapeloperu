# Fase 5: publicación

- [x] T01 Dominio en config, tests y docs. Hecho cuando: el canonical de `dist/index.html` es `https://www.extintorescapeloperu.com.pe/` y `npm test` pasa.
- [x] T02 Sitemap y robots.txt. Hecho cuando: existen `dist/sitemap-index.xml` (sin /admin/ ni /404/) y `dist/robots.txt`, y el verificador de enlaces pasa.
- [x] T03 `.htaccess` (https y www, cabeceras, caché). Hecho cuando: `dist/.htaccess` existe con las reglas (se prueban al publicar).
- [x] T04 `.gitignore`. Hecho cuando: `git status` no muestra `referencias/`.
- [x] T05 Workflow de deploy. Hecho cuando: sin el secret `FTP_SERVER` compila y no intenta subir (se confirma en el primer push).
- [x] T06 Config del CMS. Hecho cuando: tiene `site_url` y el comentario sobre `repo`.
- [x] T07 `PUBLICAR.md`. Hecho cuando: cubre de git a Search Console.
