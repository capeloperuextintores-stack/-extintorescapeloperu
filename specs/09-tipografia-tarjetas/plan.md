# Plan: fase 9

Referencias: Impeccable `typeset.md`, `bolder.md`, `polish.md`, `colorize.md`, `craft-floor.md`, `adapt.md`, `mode-persuade.md`; ui-ux-pro-max (tarjetas, estados, táctil); design-system (tokens); frontend-design (dirección).
Dirección: **"placa de equipo contra incendios"**. Títulos condensados y negros como rotulación industrial; datos en mini ficha de cifras tabulares, como la etiqueta de un extintor; la foto sobre un escaparate de luz suave; rojo solo en la acción.

## 1. Tokens (`src/styles/global.css`, dentro de `@theme`)
Escala fluida de 360 a 1920 px (`min + pendiente·vw`, calculada con esos dos extremos):

| Token | Valor | Línea | Tracking | Uso |
|---|---|---|---|---|
| `--text-display` | `clamp(2.5rem, 1.836rem + 2.949vw, 5.375rem)` (40 → 86 px) | 0.92 | -0.02em | héroe |
| `--text-titulo` | `clamp(2.25rem, 1.673rem + 2.564vw, 4.75rem)` (36 → 76) | 0.95 | -0.015em | h1 de página |
| `--text-h2` | `clamp(1.75rem, 1.404rem + 1.538vw, 3.25rem)` (28 → 52) | 1.0 | -0.01em | h2 de sección |
| `--text-h3` | `clamp(1.1875rem, 1.115rem + 0.321vw, 1.5rem)` (19 → 24) | 1.15 | -0.005em | título de tarjeta y subsección |
| `--text-entradilla` | `clamp(1.125rem, 1.082rem + 0.192vw, 1.3125rem)` (18 → 21) | 1.55 | 0 | subtítulo bajo h1/h2 |
| `--text-cuerpo` | `1.0625rem` (17) | 1.6 | 0 | cuerpo (sin cambio) |
| `--text-etiqueta` | `0.875rem` (14) | 1.2 | 0.04em | chips, sellos, nombre de dato |

Cada token lleva sus subpropiedades `--text-X--line-height` y `--text-X--letter-spacing` (así `text-h2` ya trae interlineado y tracking).

Nuevos tokens de superficie:
- `--color-bruma: #e9eaf6` (fondo de chips y fondo inferior del escaparate). `tinta` y `marca` sobre `bruma` > 9:1; `tinta-suave` ≈ 6.6:1.
- `--shadow-elevada: 0 2px 4px rgb(18 19 46 / .06), 0 14px 28px -8px rgb(18 19 46 / .18)` (hover de tarjeta; desplazamiento y desenfoque suaves, color `tinta`). La de reposo sigue siendo `--shadow-suave`.
- `--radius-lg: 12px` (tarjetas). `sm` 4 px en chips, `md` 8 px en botones.
- `--ease-salida: cubic-bezier(.16, 1, .3, 1)`.

## 2. Utilidades (`@utility`, en `global.css`)
Una sola familia; los roles se distinguen por ancho, peso, caja y tamaño a la vez:
- `tipo-display`: `font-size: var(--text-display)`, su línea y tracking, `font-weight: 850`, `font-stretch: 72%`, `text-transform: uppercase`.
- `tipo-titulo`: `--text-titulo`, peso 800, `font-stretch: 75%`, sin mayúsculas (los h1 pueden ser largos: nombres de producto).
- `tipo-seccion`: `--text-h2`, peso 800, `font-stretch: 75%`, `text-transform: uppercase`, `text-wrap: balance`.
- `tipo-tarjeta`: `--text-h3`, peso 700, `font-stretch: 87.5%` (semicondensado: los nombres de producto son largos y deben caber en 2 líneas).
- `tipo-entradilla`: `--text-entradilla`, `color: var(--color-tinta-suave)`, `max-width: 60ch`, `text-wrap: pretty`.
- `tipo-etiqueta`: `--text-etiqueta`, peso 650, tracking 0.04em, `text-transform: uppercase`, `font-variant-numeric: lining-nums tabular-nums`.
- `cifras`: `font-variant-numeric: lining-nums tabular-nums` (capacidades, teléfonos, horarios, kg, psi).
- `escaparate`: `background: radial-gradient(120% 90% at 50% 12%, var(--color-superficie) 0%, var(--color-papel) 55%, var(--color-bruma) 100%)`.
- `enlace-estirado`: `&::after { content: ''; position: absolute; inset: 0; z-index: 1; }` y `&:focus-visible { outline: none; }`. Los controles de la tarjeta llevan `relative z-10`.

Base (`@layer base`): `h1, h2, h3 { font-weight: 700; }` y `strong, b { font-weight: 650; }` para que no haya negritas sintéticas. `.prosa h2` pasa a `font-stretch: 75%; font-weight: 800`.

Tarjeta (patrón común, como clases de Tailwind en cada componente, sin utilidad propia):
`group relative flex h-full flex-col overflow-hidden rounded-lg border border-linea bg-superficie shadow-suave transition-[box-shadow,transform,border-color] duration-300 ease-salida hover:-translate-y-1 hover:border-marca/30 hover:shadow-elevada has-[[data-estirado]:focus-visible]:outline-3 has-[[data-estirado]:focus-visible]:outline-offset-2 has-[[data-estirado]:focus-visible]:outline-marca`.
El `prefers-reduced-motion` global ya anula la transición.

## 3. Anatomía de las tarjetas
**Producto** (`TarjetaProducto.astro`, también en el inicio: `TarjetaDestacada.astro` se borra):
1. Media `ImagenTarjeta` 4/3, `contain`, sobre `escaparate`; la foto con `mix-blend-mode: multiply`, así el fondo blanco de un JPG se funde con el escaparate.
2. Arriba a la izquierda, sello "Certificado UL" (icono `badge-check` + texto, `tipo-etiqueta`, borde `marca`, fondo `superficie`), solo si `certificacion === 'UL'`. Arriba a la derecha, chip de `tipo` (fondo `bruma`, texto `tinta`).
3. Abajo a la izquierda, sobre la media, una bandeja `superficie` con borde `linea` y los pictogramas `ClaseFuego` (24 px), solo si hay clases.
4. Cuerpo: h3 `tipo-tarjeta` `line-clamp-2` con el enlace estirado a la ficha.
5. Mini ficha `<dl>` en rejilla de 2 columnas (nombre `tipo-etiqueta tinta-suave`, valor `font-semibold cifras`), separadores de 1 px `linea`, con hasta 3 filas de `fichaCorta()`: Capacidad (`2 kg · 4 kg`), Agente, Presentación (`Cargado / Vacío`), Origen. Si no hay ninguna fila, sale el `resumen` (`line-clamp-3`).
6. Pie con `mt-auto` y borde superior `linea`: "Cotizar" (`AgregarCotizacion variante="boton"`, rojo, `flex-1`) y "Ver ficha" (contorno `marca`, hover con relleno `marca` y texto blanco), los dos de `min-h-11`; en 360 px caben en una fila.

**Servicio** (`TarjetaServicio.astro`):
media 4/3 `cover` con velo inferior `noche` (de 0 a 70 %) y, sobre él, un chip de grupo (icono del grupo + nombre, fondo `accion`, texto blanco) → h3 `tipo-tarjeta` con enlace estirado → resumen `tinta-suave` → lista "Incluye" (hasta 3 `puntosIncluye()`, con el icono `check` en `marca`), solo si hay puntos → pie: "Cotizar" (variante `boton`) y "Ver servicio".

**Servicio en el inicio** (`inicio/Servicios.astro`, tarjeta superpuesta 1/1): se conserva el formato de la referencia; el título pasa a `tipo-seccion text-2xl!` (condensado y en mayúsculas sobre la foto), el chip lleva el icono del grupo y se añade la affordance "Ver el servicio →" (con `group-hover:translate-x-1` en la flecha); el velo pasa a `from-noche/95 via-noche/70 to-noche/0`.

**Perfil** (`inicio/Perfiles.astro`, un solo `<a>`): con foto, media 4/3 con velo inferior y el título `tipo-tarjeta` en blanco sobre la foto; debajo, el texto y la affordance "Armar mi plan →"; el icono va en una placa `accion` de 48 px que monta sobre el borde de la foto. Sin foto: una placa horizontal con el icono en `bruma`. Hover: elevación y borde `accion`.

**Categoría** (cabecera de cada sección en `/productos/`): una banda `superficie` con borde `linea` y `rounded-lg`: miniatura 3/2 (w-28, sm:w-44) + h2 `tipo-seccion` con enlace + conteo "N productos" (`cifras tinta-suave`) + "Ver categoría →" (desde sm).

**Beneficio** (`inicio/Beneficios.astro`, franja `noche`): no son tarjetas; es una franja dividida. Columnas separadas por un filete vertical `white/15` (desde lg) y horizontal en móvil; el icono va en `llama`, a 32 px y sin caja; el título a `text-lg` peso 750; el texto en `white/80`.

**Paso del proceso** (`inicio/Proceso.astro`): la secuencia sí informa, así que se mantienen los números. Pasa a línea de tiempo vertical: un disco de 40 px con anillo `llama` y el número en `cifras`, unido al siguiente por un filete de 2 px `white/20`; sin caja por paso (quita el anidado de tarjetas); el título a `text-lg` peso 750.

## 4. Archivos
| Archivo | Cambio |
|---|---|
| `src/styles/global.css` | tokens y utilidades §1-2 |
| `specs/00-constitucion.md` | §3: tipografía, sombras y radios nuevos; §4.2 ya prohíbe antetítulos |
| `src/layouts/Base.astro` | `<link rel="preload" as="font" type="font/woff2" crossorigin>` de `archivo-latin-wdth-normal.woff2` importado con `?url` |
| `src/components/Icono.astro` | icono `check` (Lucide: `<path d="M20 6 9 17l-5-5"/>`) |
| `src/lib/catalogo.ts` + `catalogo.test.ts` | `fichaCorta(data)` y `puntosIncluye(md, max = 3)` |
| `src/components/ImagenTarjeta.astro` | escaparate, multiply en `contain` y respaldo con profundidad |
| `src/components/AgregarCotizacion.astro` | `variante="boton"` |
| `src/components/TarjetaProducto.astro`, `inicio/Productos.astro`, borrar `inicio/TarjetaDestacada.astro` | producto |
| `src/components/TarjetaServicio.astro` | servicio |
| `inicio/Servicios.astro`, `Perfiles.astro`, `Beneficios.astro`, `Proceso.astro` | tarjetas del inicio |
| Resto de `inicio/*` y páginas | `tipo-*` y sin antetítulo |
| `src/pages/index.astro`, `src/content.config.ts`, `src/content/paginas/inicio.json`, `public/admin/config.yml` | se eliminan los antetítulos |

## 5. Rendimiento
- `wdth.css` ya reparte los subsets con `unicode-range`: en español solo se descarga `latin` (unos 60 KB). Solo se precarga ese archivo (el normal; la cursiva no se usa).
- `font-display: swap` ya viene en fontsource. La precarga evita el cambio tardío de fuente; se mide el CLS y, si pasa de 0.05, se añade un fallback con `size-adjust` (no antes).
- Las tarjetas mantienen `width/height` y `aspect-ratio` en la media: sin CLS.
- Sin JS nuevo: el botón "Cotizar" usa el listener delegado que ya existe en `AgregarCotizacion`.

## 6. Riesgos
- `mix-blend-mode: multiply` oscurece una foto que no tenga fondo blanco. Solo se aplica en `ajuste="contain"`, que se usa para productos recortados.
- El aviso de "Agregado" de la variante `boton` aparece bajo el pie: se reserva su altura (`min-h-5`) para no mover la rejilla.
