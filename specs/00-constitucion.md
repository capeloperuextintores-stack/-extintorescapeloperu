# Constitución del proyecto: web de Extintores Capelo Perú

Reglas que valen para todas las fases. Si una spec de fase la contradice, manda esta, salvo que la cambie el usuario.

## 1. Stack (cambiado el 2026-12-24: Astro sustituye a SvelteKit)

| Pieza | Versión | Nota |
|---|---|---|
| Astro | la estable que instale `npm create astro@latest` (≥ 5.2) | `output: 'static'` (por defecto) → `dist/`. `site: 'https://www.extintorescapeloperu.com.pe'`, `trailingSlash: 'always'`, `build.format: 'directory'` (por defecto). **Consulta Context7 antes de escribir config de Astro, Content Collections o Tailwind.** |
| Content Collections | las de Astro | `src/content.config.ts`, loader `glob()` de `astro/loaders`, `z` de `astro/zod`. |
| Interactividad | `<script>` dentro de los `.astro` | TS empaquetado por Astro, sin framework de UI ni islas. Si una fase necesita una isla, la justifica su plan. |
| Tailwind CSS | 4.x con `@tailwindcss/vite` | Lo instala `npx astro add tailwind`. Tokens en `@theme` dentro de `src/styles/global.css`. `@astrojs/tailwind` (v3) no se usa. |
| Sveltia CMS | último de unpkg | `public/admin/`, backend `github`. Modo local con la File System Access API (spec §4.1). |
| Node | 22 LTS | Local y en GitHub Actions. |
| Markdown | `marked` | Solo para campos `markdown` del CMS (cuerpo de post, descripciones), que viven dentro del JSON. |
| Fuente | `@fontsource-variable/archivo` | Autoalojada. Ver tokens. |
| Tests | Vitest | Solo lógica pura (p. ej. `construirMensaje()`, fase 3). |
| Despliegue | GitHub Actions + `SamKirkland/FTP-Deploy-Action@v4.4.0` | `dist/` → `public_html/` de Hostinger. |

Dependencias nuevas: solo si ahorran más que unas pocas líneas y lo anota el plan de la fase.

## 2. Principios

1. **Estático.** Astro genera HTML puro en `dist/` (`output: 'static'`, `trailingSlash: 'always'`). Sin servidor, sin base de datos, sin API propia; Hostinger compartido solo sirve archivos.
2. **El contenido vive en el repo.** Archivos JSON en `src/content/<coleccion>/`, declarados como Content Collections con schema zod (un dato mal escrito rompe el build, no la web). Las imágenes subidas van a `public/images/uploads/` y se referencian como texto (`/images/uploads/x.jpg`).
3. **El cliente edita en el CMS**, no en el código. Todo texto que el cliente pueda querer cambiar (teléfonos, horarios, catálogo, textos de páginas) sale de una colección del CMS.
4. **Sin precios.** Ningún modelo, componente ni texto muestra precios. La conversión es la cotización por WhatsApp.
5. **Accesibilidad AA.** Contraste 4.5:1 (3:1 en texto grande y en elementos no textuales), navegación completa con teclado, foco visible, `alt` obligatorio, `prefers-reduced-motion` respetado, HTML semántico (`nav`, `main`, `button` vs `a`).
6. **Rendimiento.** Objetivo Lighthouse móvil ≥ 90 en rendimiento y 100 en accesibilidad. JS mínimo, imágenes con `width/height`, `loading="lazy"` bajo el pliegue y fuentes con `font-display: swap`.
7. **SEO local.** `lang="es-PE"`, título y descripción por página, URLs legibles, datos de `LocalBusiness` (schema.org) con dirección de Independencia, Lima, sitemap y Open Graph (en la fase de publicación).
8. **Verdad.** Sin testimonios, clientes, cifras ni sellos inventados. Solo lo que está en `PRODUCT.md` → "Evidence on Hand".

## 3. Tokens de diseño

### Estrategia de color: **Committed**
Escena física: un jefe de mantenimiento, un administrador de tienda o un dueño de casa, de día, en el móvil o en el PC de oficina, comparando proveedores con el formulario de Defensa Civil en mente. Por eso, **base clara**. El azul de la marca ocupa regiones enteras (barra superior, header, bandas del héroe, footer); el rojo queda **reservado para la acción** (Cotizar, carrito, contador), así la acción primaria es inconfundible. La llama (naranja y amarillo) se usa solo sobre azul y para la selección: nunca como texto sobre blanco.

| Token (`--color-*`) | Valor | Rol |
|---|---|---|
| `marca` | `#0004A8` | Regiones de marca: header, bandas, footer. Texto de enlace sobre claro. |
| `marca-oscuro` | `#383086` | Barra superior, hover de superficies azules. |
| `noche` | `#0B0C3A` | Footer y fondos profundos. |
| `accion` | `#E61B22` | Botón Cotizar, contador del carrito y estados activos. Texto blanco encima (4.62:1). Como texto, solo sobre blanco (4.62:1), nunca sobre `papel` `#F7F7FB` (4.32:1, no llega a AA): en estados activos sobre `papel` usar un elemento no textual (subrayado o indicador) o el texto en `marca`. |
| `accion-hover` | `#C4141A` | Hover/active de `accion`. |
| `llama` | `#F6980C` | Acentos y anillo de foco **sobre superficies azules** (5.9:1 sobre `marca`). |
| `chispa` | `#FFE201` | Fondo de `::selection` (texto `tinta`). Medido en el borde de la llama del logo; por confirmar. |
| `papel` | `#F7F7FB` | Fondo de la página (blanco teñido de azul). |
| `superficie` | `#FFFFFF` | Tarjetas y paneles. |
| `linea` | `#D9DAE8` | Solo separadores decorativos de 1px (no bordes de campos). |
| `borde-campo` | `#8A8CA8` | Bordes de campos de formulario: 3.28:1 sobre blanco y 3.07:1 sobre `papel` (mínimo 3:1 en elementos no textuales). |
| `tinta` | `#12132E` | Texto principal. |
| `tinta-suave` | `#4A4C6B` | Texto secundario (≥ 7:1 sobre `papel`). |
| `error` | `#B3261E` | Mensajes de error de formularios. |
| `whatsapp` | `#25D366` | Solo el botón flotante, con glifo `#062E14`. Excepción por reconocimiento. |

Anillo de foco: `outline: 3px solid var(--color-marca); outline-offset: 2px` sobre claro; dentro de superficies azules (clase `.sobre-marca`) se cambia a `--color-llama`. Caret: `accion`. Scrollbar: pulgar `marca`, carril `papel`.

### Tipografía
- Familia única: **Archivo** variable (ejes `wght` y `wdth`), como el "EXTINTORES" condensado del logo. Cada rol es una clase de `global.css` y combina ancho, peso, caja y tamaño; no se arman títulos con clases sueltas.

| Clase | Tamaño (360 → 1920 px) | Peso / ancho | Uso |
|---|---|---|---|
| `tipo-display` | 40 → 86 px | 850 / 72 %, mayúsculas | héroe |
| `tipo-titulo` | 36 → 76 px | 800 / 75 % | h1 de página |
| `tipo-seccion` | 28 → 52 px | 800 / 75 %, mayúsculas | h2 de sección |
| `tipo-tarjeta` | 19 → 24 px | 700 / 87.5 % | título de tarjeta y subsección |
| `tipo-entradilla` | 18 → 21 px | 400 / 100 %, `tinta-suave`, 60ch | subtítulo bajo h1/h2 |
| cuerpo (`text-cuerpo`) | 17 px / 1.6 | 400 / 100 % | texto corrido |
| `tipo-etiqueta` | 14 px | 650, mayúsculas, 0.04em | chips, sellos, nombre de dato (nunca antetítulo) |

- Capacidades, teléfonos, horarios, kg y psi llevan `cifras` (tabulares). Negritas: `strong` 650, `h1`-`h3` 700 como base. Medida del cuerpo: `max-width: 68ch`. Token extra de superficie: `bruma` `#E9EAF6` (chips y escaparate de la foto).
- Más aire encima de cada título que debajo (`margin-top` ≈ 2× `margin-bottom`).

### Espaciado y radios
- Escala de 4 px: usar los pasos de Tailwind (1 = 0.25rem). Secciones: `py-16` en móvil y `py-24` en escritorio. Contenedor: `max-w-7xl` y `px-4 sm:px-6 lg:px-8`.
- Radios: `--radius-sm: 4px` (inputs, badges, chips), `--radius-md: 8px` (botones), `--radius-lg: 12px` (tarjetas), `--radius-full` solo para el contador y el botón flotante.
- Sombras: dos, suaves y del color `tinta`. `shadow-suave` (`0 1px 2px / .06, 0 4px 12px / .06`) en reposo (tarjetas y mega-menú); `shadow-elevada` (`0 2px 4px / .06, 0 14px 28px -8px / .18`) en el hover de tarjeta. Curva de salida: `ease-salida`.

## 4. Reglas de diseño
1. **Impeccable primero** (`~/.claude/plugins/marketplaces/impeccable/plugin/skills/impeccable/`), modo **Persuade** en las páginas públicas. Después, ui-ux-pro-max para dudas puntuales.
2. Prohibido: eyebrows/kickers, rejillas de tarjetas iguales de icono+título+texto como estructura de sección, métrica como héroe, numeración 01/02/03, texto con degradado, glass decorativo, `border-left` de color > 1px, sombras duras desplazadas, emojis como iconos (usar SVG), modales innecesarios.
3. Fuentes prohibidas: Fraunces, Playfair, Cormorant, Lora, Newsreader, Space Grotesk, IBM Plex, Inter (display), DM Sans, Outfit, Plus Jakarta.
4. Todo componente interactivo tiene los estados hover, focus-visible, active, disabled y, si aplica, error y empty.
5. Iconos: todos inline en `src/components/Icono.astro` (prop `name`): los de interfaz copiados de Lucide (licencia ISC; Mail, Phone, ShoppingCart, ChevronDown, Menu, X) y los de marca (WhatsApp, Facebook, Instagram, TikTok, YouTube). Sin paquete de iconos: son una decena de paths.
6. `DESIGN.md` se escribe al final, a partir de lo construido.

## 5. Flujo de agentes
Ver `.claude/skills/orquestador/SKILL.md`. En resumen: el explorador resume → el planificador escribe spec/plan/tasks → el programador hace una tarea a la vez → el revisor compila y verifica el "hecho cuando…". Una tarea toca de 1 a 3 archivos.

## 6. Convenciones
- Rutas y slugs en español, kebab-case y sin tildes: `/productos/certificados-ul/`.
- Componentes en PascalCase y en español: `Cabecera.astro`, `MegaMenu.astro`.
- TypeScript en `src/lib` y en los `<script>`. Textos de la interfaz en español de Perú, trato de usted.
- Todo enlace interno termina en `/` (lo exige `trailingSlash: 'always'`).
- Un `<script>` de un componente que se usa varias veces se empaqueta **una sola vez**: inicializa todas las instancias con `document.querySelectorAll('[data-…]')`, nunca con un id fijo.
- Ningún `.astro` lee los JSON con `import`: se usa `getCollection` / `getEntry`, para que pase por el schema.

```
astro.config.mjs        site, trailingSlash, plugin de Tailwind
src/
  content.config.ts     colecciones y schemas zod
  content/              contenido del CMS (JSON)
    ajustes/sitio.json
    categorias/  productos/  servicios/  posts/  albumes/  paginas/
  styles/global.css     tokens (@theme) y estilos base
  layouts/Base.astro    html, head, barra, cabecera, main, pie
  components/           componentes .astro
  lib/
    sitio.ts            obtenerSitio() + enlaceWhatsApp()
    navegacion.ts       menú y mega-menú
    carrito.ts          carrito de cotización en localStorage (fase 3)
  pages/                ver el mapa en specs/00-fundacion/spec.md
public/
  admin/ (index.html, config.yml)   images/uploads/   .htaccess   favicon   logo
.github/workflows/deploy.yml
```

## 7. Supuestos (editables por el usuario)
| # | Supuesto | Si cambia… |
|---|---|---|
| S1 | CMS = Sveltia CMS: en local, "Work with Local Repository" (Chrome/Edge); online, login con token fine-grained de GitHub (Contents RW) | Con más editores o no técnicos: OAuth con el worker sveltia-cms-auth en Cloudflare (`base_url` en `config.yml`). |
| S2 | Hostinger con hosting compartido | Un VPS permitiría compilar en el servidor; el workflow de FTP sigue sirviendo. |
| S3 | WhatsApp de cotizaciones: `51954150054` | Se cambia en el CMS (Ajustes → WhatsApp), sin tocar código. |
| S4 | Chat = botón flotante de WhatsApp, sin chat en vivo | Un widget externo se añadiría en el layout. |
| S5 | Despliegue: GitHub Actions compila en cada push a `main` y sube `dist/` por FTP(S) a `public_html/` | Alternativa: Actions publica `dist/` en una rama `deploy` y hPanel Git la despliega (hPanel no compila). |
| S8 | Repo de GitHub: `OWNER/REPO` (placeholder) | Se sustituye en `public/admin/config.yml` cuando exista. |
| S6 | Dominio: www.extintorescapeloperu.com.pe (confirmado; los correos siguen en @extintorescapeloperu.com) | La URL canónica, el sitemap y `.htaccess` usan este dominio. |
| S7 | `#FFE201` como amarillo de la llama (único color pendiente; medido en el borde) | Confirmar con el logo original. |
