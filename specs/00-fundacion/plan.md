# Plan de la fase 1: Base del proyecto (Astro)

Alcance: sección 1 de `spec.md`, fila 1. Criterios: `spec.md` §7.

## Archivos
| Archivo | Qué |
|---|---|
| (borrados) | Restos de SvelteKit: `package.json`, `package-lock.json`, `node_modules/`, `tsconfig.json`, `vite.config.ts`, `src/`, `static/`, `.svelte-kit/`, `build/`, `.npmrc`. |
| `.gitignore` | `node_modules/`, `dist/`, `.astro/`, `.env*`, `.DS_Store`, `Thumbs.db`. |
| `package.json`, `astro.config.mjs`, `tsconfig.json` | Scaffold de `npm create astro@latest` (plantilla minimal, TS strict). Config: `site`, `trailingSlash: 'always'`, plugin `@tailwindcss/vite` en `vite.plugins`. Scripts `dev`, `build`, `preview`, `check` (`astro check`). |
| `src/styles/global.css` | `@import "tailwindcss";`, la fuente, `@theme` con los tokens de la constitución §3 y la base (selección, caret, scrollbar, foco, `.sobre-marca`, `prefers-reduced-motion`). |
| `src/content.config.ts` | Colección `ajustes` (fase 1); el resto se añade en su fase. |
| `src/content/ajustes/sitio.json` | Datos reales de `referencias/capelo/datos-empresa.md` (corregir `hotmaol` → `hotmail`). |
| `src/lib/sitio.ts` | `obtenerSitio()` y `enlaceWhatsApp(numero, texto)`. |
| `src/lib/navegacion.ts` | Menú principal y columnas del mega-menú (spec §3). |
| `src/components/Icono.astro` | SVG inline de interfaz (Lucide) y de marca. |
| `src/components/BarraSuperior.astro` | Barra superior. |
| `src/components/Cabecera.astro` | Header sticky, logo, menú de escritorio, carrito y Cotizar. |
| `src/components/MegaMenu.astro` | Botón disclosure + panel (una instancia por menú). |
| `src/components/MenuMovil.astro` | Panel móvil con acordeones. |
| `src/components/PiePagina.astro`, `BotonWhatsApp.astro` | Footer y botón flotante. |
| `src/layouts/Base.astro` | `<html lang="es-PE">`, head (título, descripción, favicon, `theme-color`), "Saltar al contenido", barra, cabecera, `<main>`, pie, botón. |
| `src/pages/{index,nosotros,productos,servicios,galeria,blog,contacto,cotizacion,404}.astro` | Páginas mínimas y la 404. |
| `public/logo-capelo.png`, `public/favicon.png` | Copia del logo de `referencias/capelo/`. |
| `public/.htaccess` | `ErrorDocument 404 /404.html`, `DirectoryIndex index.html`. |
| `public/admin/index.html`, `public/admin/config.yml` | Sveltia CMS con la colección Ajustes. |
| `.github/workflows/deploy.yml` | Build y subida de `dist/` por FTP(S). |

## Decisiones
1. **Astro, sin framework de UI.** Lo pide el usuario. Todo es HTML estático; la interactividad (mega-menú, menú móvil y, en la fase 3, el carrito) cabe en `<script>` de TS que Astro empaqueta. Sin islas: cero runtime de framework en el cliente, lo que ayuda al objetivo Lighthouse ≥ 90.
2. **Content Collections con `glob()` sobre JSON**, también para `ajustes` y `paginas` (un archivo = una entrada; `getEntry('ajustes', 'sitio')`). Un solo patrón para todo y validación zod en el build: si el cliente guarda un dato inválido desde el CMS, falla el workflow y la web publicada no se rompe. `file()` no se usa porque exige un array con `id` por entrada, que no es lo que escribe una colección `files` de Sveltia.
3. **JSON y no Markdown con frontmatter:** se mantiene la decisión anterior; los campos `markdown` van como texto dentro del JSON y se pasan por `marked` (fase 2+).
4. **Imágenes en `public/images/uploads` como texto, sin `image()` de Astro.** `image()` exige rutas relativas al archivo de contenido dentro de `src/`, y Sveltia escribe una ruta única por `media_folder`/`public_folder`: hacer que coincidan es frágil y cualquier desajuste rompe el build del cliente. Se paga con imágenes sin optimizar; se mitiga con `width`/`height`, `loading="lazy"` y `decoding="async"`, y con la indicación al cliente de subir JPG/WebP de menos de 300 KB. `// shortcut: imágenes sin optimizar; pasar a src/assets + image() si Lighthouse móvil baja de 90 por imágenes`.
5. **`sitio.ts` asíncrono:** `obtenerSitio()` envuelve `getEntry('ajustes','sitio')` y lanza un error claro si falta; `enlaceWhatsApp(numero, texto)` es pura (recibe el número), así sirve tanto en el frontmatter como en los `<script>` del cliente (que lo leen de un `data-whatsapp`).
6. **Navegación estática en la fase 1** (`navegacion.ts`). Astro no rastrea enlaces en el build, así que los enlaces del mega-menú a rutas del catálogo (fase 2) no rompen nada: dan 404 hasta entonces y el revisor no los cuenta como fallo.
7. **Mega-menú sin librería:** `button` con `aria-expanded` y panel `hidden`. Hover con retardo (`pointerenter`/`pointerleave` + `setTimeout`), clic y teclado sobre el mismo estado, clic fuera con un listener en `document` mientras está abierto. Como cada navegación es una carga de página completa (sin `ClientRouter`), "cerrar al navegar" sale gratis. El script se empaqueta una vez: inicializa todos los `[data-megamenu]`.
8. **`aria-current`** se calcula en el servidor con `Astro.url.pathname`, sin JS.
9. **Carrito en la fase 1:** solo el icono y el enlace, con el contador oculto. El estado llega en la fase 3.
10. **CMS:** `backend: { name: github, repo: OWNER/REPO, branch: main }` con un `# TODO` visible. Sirve para los dos flujos sin cambios: el modo local no usa el backend ni `local_backend`. El admin vive en `public/` (estático) y nunca en una página `.astro`.
11. **`git init` en T0:** el modo local de Sveltia lo exige, y el repo se sube a GitHub en la fase 5 (cuando el usuario lo cree).
12. **Despliegue en la fase 1 (T13), activación en la fase 5.** El workflow es un solo archivo y es la mitad del flujo online que pide el usuario (guardar → commit → build → web), así que se escribe ya junto al resto de la base. No puede ejecutarse hasta que existan el repo y los secrets, por eso la primera ejecución real y el dominio quedan en la fase 5. **FTP-Deploy-Action** frente a la rama `deploy` + hPanel Git: un solo job, sin rama extra ni configuración en hPanel, y subida incremental. Protocolo `ftps`; si Hostinger lo rechaza, `ftp` (la contraseña viaja sin cifrar: anotarlo como riesgo en el workflow).
13. **Logo:** PNG con `width`/`height` explícitos y `alt="Extintores Capelo Perú"`, sobre una placa blanca (`superficie`, radio 8px) dentro del header azul, porque el "EXTINTORES" azul del logo pierde contraste sobre `marca`. Si el cliente entrega un SVG o una versión en blanco, se reemplaza.

## Fuera de alcance (fase 1)
Colecciones de catálogo, tarjetas, carrito funcional, contenido de las páginas, primera ejecución del despliegue, dominio, HTTPS, sitemap y schema.org.
