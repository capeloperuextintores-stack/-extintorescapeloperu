# Tareas de la fase 1: Base (Astro)

Una tarea a la vez, en orden. Antes de cualquier config de Astro, Content Collections, Tailwind 4, Sveltia o GitHub Actions, consulta Context7. Reglas: `specs/00-constitucion.md`. Decisiones: `plan.md`.

**[x] T0. Limpieza de SvelteKit y `git init`**
Archivos: borra `package.json`, `package-lock.json`, `node_modules/`, `tsconfig.json`, `vite.config.ts`, `src/`, `static/`, `.svelte-kit/`, `build/`, `.npmrc` (los que existan); reescribe `.gitignore`.
**No toques** `CLAUDE.md`, `PRODUCT.md`, `specs/`, `referencias/` ni `.claude/`. `.gitignore`: `node_modules/`, `dist/`, `.astro/`, `.env`, `.env.*`, `.DS_Store`, `Thumbs.db`. Después, `git init -b main` en la raíz (si la versión de git no admite `-b`, `git init` y `git branch -M main`) y comprueba que `git config user.name` y `user.email` tienen valor; si no, avisa al usuario (los necesita la opción "Commit Changes to Git" de Sveltia) sin inventarlos.
Hecho cuando: en la raíz solo quedan `CLAUDE.md`, `PRODUCT.md`, `specs/`, `referencias/`, `.claude/`, `.gitignore` y `.git/`; `git status` responde en la rama `main`.

**[x] T1. Scaffold de Astro**
Archivos: `package.json`, `astro.config.mjs`, `tsconfig.json`.
`npm create astro@latest` con la plantilla minimal y TypeScript strict, sin inicializar git (ya existe). Si se niega porque la carpeta no está vacía, créalo en una subcarpeta temporal y mueve sus archivos a la raíz (sin pisar `.gitignore`), luego borra la subcarpeta y el `README.md` y `src/pages/index.astro` de ejemplo solo si estorban. En `astro.config.mjs`: `site: 'https://extintorescapeloperu.com'`, `trailingSlash: 'always'` (output estático y `build.format` por defecto). Instala `@astrojs/check` y `typescript` como dev y añade el script `"check": "astro check"`. Fija `"engines": { "node": ">=22" }`.
Hecho cuando: `npm run build` genera `dist/index.html` y `npm run check` pasa sin errores.

**[x] T2. Tailwind 4, fuente y tokens**
Archivos: `astro.config.mjs`, `src/styles/global.css`, `package.json`.
`npx astro add tailwind` (debe añadir `@tailwindcss/vite` en `vite.plugins`; si añade `@astrojs/tailwind`, deshazlo: es v3). Instala `@fontsource-variable/archivo` (si trae un CSS con el eje `wdth`, impórtalo; si no, ver constitución §3). En `global.css`: `@import "tailwindcss";`, la fuente, `@theme` con todos los colores, radios, sombra y tamaños de la constitución §3 y `--font-sans: 'Archivo Variable', system-ui, sans-serif`; la base: `body` en `papel`/`tinta` a 1.0625rem/1.6; `::selection` en `chispa`; `caret-color` `accion`; scrollbar; `:focus-visible` con outline de 3px en `marca` y `.sobre-marca :focus-visible` en `llama`; un bloque `prefers-reduced-motion` que anula transiciones y animaciones.
Impeccable: `colorize.md`, `typeset.md`.
Hecho cuando: con `global.css` importado en `src/pages/index.astro` de prueba, las clases `bg-marca`, `text-accion` y `font-sans` (Archivo) salen en el CSS de `dist/` y el build pasa.

**[x] T3. Colección Ajustes y helpers**
Archivos: `src/content.config.ts`, `src/content/ajustes/sitio.json`, `src/lib/sitio.ts`.
`content.config.ts`: colección `ajustes` con `glob({ pattern: '*.json', base: './src/content/ajustes' })` y el schema zod de `spec.md` §4 (ajustes; `whatsapp` con `.regex(/^51\d{9}$/)`, URLs de redes con `.url()` opcional). JSON con los datos reales de `referencias/capelo/datos-empresa.md`; saludo sin emoji: "Hola, Extintores Capelo. Quisiera información." `sitio.ts` exporta `obtenerSitio()` (`getEntry('ajustes', 'sitio')`, lanza un `Error` claro si no existe, devuelve `.data`) y `enlaceWhatsApp(numero: string, texto: string)` → `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`.
Hecho cuando: `npm run check` y `npm run build` pasan; con `"whatsapp": "123"` el build falla con un error de schema (y se restaura el valor real).

**[x] T4. Datos de navegación**
Archivos: `src/lib/navegacion.ts`.
Exporta `menuPrincipal` (Inicio, Productos, Servicios, Nosotros, Galería, Blog, Contacto) y `megaMenus` con `{ productos: { columnas: [{ titulo, href?, enlaces: [{ texto, href }] }], verTodos }, servicios: … }`, exactamente con las tablas de `spec.md` §3. Todos los `href` terminan en `/`; slugs en kebab-case sin tildes (p. ej. `/productos/extintores/pqs-abc/`, `/servicios/recarga-de-extintores/`). En la fase 1 ninguna columna lleva `href` de título.
Hecho cuando: `npm run check` pasa y los textos y columnas coinciden con `spec.md` §3.

**[x] T5. Iconos y barra superior**
Archivos: `src/components/Icono.astro`, `src/components/BarraSuperior.astro`.
`Icono` recibe `name: 'mail' | 'phone' | 'cart' | 'chevron-down' | 'menu' | 'x' | 'whatsapp' | 'facebook' | 'instagram' | 'tiktok' | 'youtube'` y `class?`, y pinta un SVG inline con `aria-hidden="true"` (los de interfaz copiados de Lucide, trazo `currentColor`). La barra va en `marca-oscuro` con `.sobre-marca`; 36 px de alto visual, pero el área táctil de cada enlace llega a 44 px (padding o pseudo-elemento que sobresale, sin tapar el header); `aria-label` en los iconos-enlace; horario solo desde `lg`. Todo sale de `await obtenerSitio()`.
Impeccable: `layout.md`, `typeset.md`.
Hecho cuando: renderizada en una página, muestra el correo, el teléfono y las 5 redes con sus URLs de `sitio.json`, y el foco se ve en `llama`.

**[x] T6. Mega-menú**
Archivos: `src/components/MegaMenu.astro`.
Props: `etiqueta` y `datos` (una entrada de `megaMenus`). Marcado: raíz con `data-megamenu`, `button` disclosure (`aria-expanded="false"`, `aria-controls` con un id derivado de la etiqueta) + panel `hidden` de ancho completo (`superficie`, sombra, borde superior de 1px `linea`); columnas con título de grupo (mínimo 1.0625rem / 17 px, semibold, en `marca`, mayúscula inicial normal, sin versalitas; título de columna, no etiqueta sobre un titular), igual que las etiquetas de los enlaces; en Productos el título es enlace solo si la columna trae `href` (fase 1: texto); en Servicios siempre texto; pie "Ver todos…". `<script>` único que recorre todos los `[data-megamenu]`: abrir con clic, Enter/Espacio (nativo del `button`) o hover con 150 ms; cerrar con Esc (foco al botón), clic fuera, salida del puntero (300 ms); abrir uno cierra el otro. Chevron de `Icono` que gira 180° (sin transición con reduced-motion). Estados hover y focus en cada enlace.
Impeccable: `layout.md`, `harden.md`, `animate.md`.
Hecho cuando: cumple el criterio 6 de `spec.md` §7 probado con teclado y ratón, y `aria-expanded` cambia en el DOM.

**[x] T7. Cabecera**
Archivos: `src/components/Cabecera.astro`, `public/logo-capelo.png`.
Copia el logo desde `referencias/capelo/logo-capelo.png`. Header `sticky top-0` en `marca` con `.sobre-marca`; el logo sobre placa blanca (plan, decisión 13) con enlace a `/`; desde `lg`, el menú de escritorio con dos `MegaMenu` y enlaces simples, con `aria-current="page"` calculado con `Astro.url.pathname` (subrayado de 2px en `llama`); a la derecha, `Icono name="cart"` (enlace a `/cotizacion/`, `aria-label="Lista de cotización"`, contador con `hidden` mientras sea 0) y el botón **Cotizar** en `accion`/`accion-hover`, texto blanco, 44 px de alto. Por debajo de `lg`, el hueco para `MenuMovil` (T8).
Impeccable: `layout.md`, `colorize.md`, `harden.md`.
Hecho cuando: en 1280 px se ven el logo, los 7 enlaces y Cotizar en una fila sin desbordar, y en 375 px se ven el logo, Cotizar y el hueco de la hamburguesa.

**[x] T8. Menú móvil**
Archivos: `src/components/MenuMovil.astro`, `src/components/Cabecera.astro` (montarlo).
Botón hamburguesa (`aria-expanded`, `aria-controls`, `aria-label="Abrir menú"`), visible solo por debajo de `lg`. Panel a pantalla completa en `marca` con `.sobre-marca`; Productos y Servicios como acordeones (`button` + lista con los títulos de grupo y sus enlaces); el resto, enlaces simples; datos de contacto al pie (de `obtenerSitio()`). `<script>`: foco atrapado, Esc y el botón de cerrar lo cierran y el foco vuelve a la hamburguesa; `overflow: hidden` en `body` mientras está abierto.
Impeccable: `adapt.md`, `harden.md`.
Hecho cuando: en 375 px se abre y se cierra con el dedo y con el teclado, los acordeones funcionan y no hay scroll horizontal.

**[x] T9. Footer y botón de WhatsApp**
Archivos: `src/components/PiePagina.astro`, `src/components/BotonWhatsApp.astro`.
Footer en `noche` con `.sobre-marca` y rejilla asimétrica (marca y lema más ancha; contacto, horario y redes), credenciales en texto separadas por punto medio (sin logos) y "© {año} {razon_social}". Datos en `tabular-nums`; todo de `obtenerSitio()`. Botón flotante: `a` fijo abajo a la derecha (`bottom-4 right-4`, 56 px, `rounded-full`, fondo `whatsapp`, glifo `#062E14`), `href={enlaceWhatsApp(sitio.whatsapp, sitio.saludo_whatsapp)}`, `target="_blank"`, `rel="noopener"`, `aria-label="Escríbenos por WhatsApp"`. El footer deja `pb-24`.
Impeccable: `layout.md`, `typeset.md`, `colorize.md`.
Hecho cuando: se cumplen los criterios 4 y 5 de `spec.md` §7.

**[x] T10. Layout base, favicon y 404**
Archivos: `src/layouts/Base.astro`, `src/pages/404.astro`, `public/favicon.png`.
`Base.astro`: props `titulo?` y `descripcion?` (por defecto `seo_titulo` y `seo_descripcion` de ajustes); importa `global.css`; `<html lang="es-PE">`, `meta viewport`, `theme-color` `#0004A8`, favicon; enlace "Saltar al contenido" (visible al recibir foco) → `BarraSuperior` → `Cabecera` → `<main id="contenido"><slot /></main>` → `PiePagina` → `BotonWhatsApp`. `404.astro` usa `Base` y muestra un texto en español y enlaces a Inicio, Productos y WhatsApp. Favicon a partir del logo de `referencias/capelo/`.
Impeccable: `layout.md`, `harden.md`.
Hecho cuando: `dist/index.html` y `dist/404.html` traen el header y el footer ya renderizados (criterio 3) y Tab muestra primero "Saltar al contenido".

**[x] T11. Páginas mínimas**
Archivos: `src/pages/{index,nosotros,productos,servicios,galeria,blog,contacto,cotizacion}.astro`. Excepción a la regla de 1 a 3 archivos: son 8 archivos casi idénticos de unas 5 líneas.
Cada una usa `Base` con un `titulo` propio, un `h1` y un párrafo de una línea. En `cotizacion`, el estado vacío provisional: "Su lista está vacía", más enlaces a Productos, Servicios y WhatsApp.
Impeccable: `typeset.md`.
Hecho cuando: se cumple el criterio 1 de `spec.md` §7 (`dist/<ruta>/index.html` para las 7 rutas) y cada página tiene un `<title>` distinto.

**[x] T12. Sveltia CMS y `.htaccess`**
Archivos: `public/admin/index.html`, `public/admin/config.yml`, `public/.htaccess`.
`index.html`: HTML mínimo con `<meta name="robots" content="noindex">` que carga `https://unpkg.com/@sveltia/cms/dist/sveltia-cms.js`. `config.yml`: `backend: { name: github, repo: OWNER/REPO, branch: main }` con `# TODO: repo real (fase 5)`, `media_folder: public/images/uploads`, `public_folder: /images/uploads`, `locale: es` si Sveltia lo admite, y la colección `ajustes` (tipo `files`) → `src/content/ajustes/sitio.json`, `format: json`, con todos los campos del schema de T3 y etiquetas en español; `whatsapp` con `pattern: ['^51\d{9}$', 'Código 51 + 9 dígitos, sin espacios']`. `.htaccess`: `ErrorDocument 404 /404.html` y `DirectoryIndex index.html`.
Hecho cuando: el build copia los tres archivos a `dist/`; con `npm run dev`, `http://localhost:4321/admin/index.html` muestra el login de Sveltia con "Work with Local Repository" y sin errores de config en consola. La prueba de guardado en local (criterio 9) la hace una persona en Chrome o Edge; el revisor la deja anotada como pendiente manual si no puede hacerla.

**[x] T13. Workflow de despliegue**
Archivos: `.github/workflows/deploy.yml`.
`on: push` a `main` y `workflow_dispatch`; `concurrency: { group: deploy, cancel-in-progress: false }`; un job en `ubuntu-latest`: `actions/checkout`, `actions/setup-node` con `node-version: 22` y `cache: npm`, `npm ci`, `npm run build`, y `SamKirkland/FTP-Deploy-Action@v4.4.0` con `server: ${{ secrets.FTP_SERVER }}`, `username: ${{ secrets.FTP_USERNAME }}`, `password: ${{ secrets.FTP_PASSWORD }}`, `protocol: ftps`, `local-dir: ./dist/`, `server-dir: public_html/`. Comentario en la cabecera: qué secrets crear y dónde, y `# si Hostinger rechaza ftps, usar ftp (sin cifrar)`. Versiones de `checkout`/`setup-node`: las mayores actuales según Context7.
Hecho cuando: el YAML parsea sin errores (p. ej. `npx yaml-lint` o `node -e` con un parser), cumple el criterio 11 de `spec.md` §7 y no contiene credenciales. La primera ejecución real queda para la fase 5.

**[x] T14. Verificación de la fase (revisor)**
Sin archivos. Comprueba los criterios 1 a 11 de `spec.md` §7: build y check; `grep -ri "precio\|S/\." src/`, la búsqueda de emojis y la de fuentes prohibidas, vacías; ningún resto de SvelteKit; contraste de los pares de tokens; teclado en los mega-menús y en el menú móvil; 375 px sin scroll horizontal; YAML del workflow.
Impeccable: `audit.md`, `craft-floor.md`.
Hecho cuando: los 11 criterios están marcados como OK (o el 9 como "pendiente manual" con el motivo) en el informe del revisor.

## Pendientes para fases siguientes

- Prueba manual del CMS en local (criterio 9): guardar un cambio desde "Work with Local Repository" en Chrome o Edge.
- Tab dentro de los paneles del mega-menú.
- Toque real en tablet.
- Reemplazar `OWNER/REPO` en `public/admin/config.yml` por el repositorio real.
- Primera ejecución del deploy (`.github/workflows/deploy.yml`) en la fase 5.
