# Plan de la fase 2: catálogo

## Archivos
| Archivo | Qué |
|---|---|
| `src/content.config.ts` | Colecciones `categorias`, `productos` y `servicios` (zod) con el helper `opc()`. |
| `src/lib/catalogo.ts` + `catalogo.test.ts` | Funciones puras, sin `astro:content`: `ordenar`, `agruparPorCategoria` (lanza el error si falta la categoría), `megaMenuProductos`, `megaMenuServicios`, `relacionados` y `agruparEspecificaciones`. |
| `src/lib/navegacion.ts` | Se quitan los datos estáticos y se añade `obtenerMegaMenus()` (async, con `getCollection` y las funciones de `catalogo.ts`). Se conservan `menuPrincipal` y los tipos. |
| `src/components/Cabecera.astro`, `MenuMovil.astro` | Usan `await obtenerMegaMenus()`. En el menú móvil, el título de columna pasa a ser enlace si tiene `href`. |
| `src/components/ClaseFuego.astro` | Pictograma SVG inline de cada clase de fuego, con su significado. |
| `src/components/AgregarCotizacion.astro` | Formulario GET con `data-cotizar` (spec §3). |
| `src/components/MigasDePan.astro` | `nav` + `ol`, `aria-current` y JSON-LD `BreadcrumbList`. |
| `src/components/FiltroClases.astro` | Fieldset de radios y un único `<script>`. |
| `src/components/TarjetaProducto.astro`, `TarjetaServicio.astro` | Tarjetas. |
| `src/styles/global.css` | Clases `.prosa` (markdown) y `.tabla-control` (especificaciones). |
| `src/pages/productos.astro` | Listado completo (se reemplaza el placeholder). |
| `src/pages/productos/[categoria]/index.astro` | Categoría. |
| `src/pages/productos/[categoria]/[producto].astro` | Ficha de producto. |
| `src/pages/servicios.astro`, `src/pages/servicios/[servicio].astro` | Listado y ficha de servicio. |
| `src/content/{categorias,productos,servicios}/*.json` | Semilla (4 + 16 + 3). |
| `public/images/uploads/*` | Las 5 fotos con URL conocida en `catalogo.md`. |
| `public/admin/config.yml` | Las 3 colecciones nuevas. |
| `scripts/verificar-enlaces.mjs` + `.test.mjs` | Comprobador de enlaces internos sobre `dist/`. |
| `package.json` | `marked`; `test` con globs; `build` = `astro build && node scripts/verificar-enlaces.mjs` (en la tarea T20, cuando ya no quedan enlaces rotos). |

## Decisiones
1. **Rutas por id de archivo.** `getStaticPaths` sale de `getCollection` con `params: { categoria: p.data.categoria.id, producto: p.id }`. Los ids de producto son únicos en toda la colección, no solo dentro de cada categoría.
2. **Referencia rota = build roto, forzado.** No está confirmado que `reference()` falle sola, así que `agruparPorCategoria()` lanza `Error('Producto "<id>" apunta a la categoría "<cat>", que no existe')`, y la usan todas las páginas de productos y el mega-menú. Lo cubre un test unitario y una prueba manual en T21. Consecuencia en el CMS: borrar una categoría con productos rompe el despliegue y la web sigue con la versión anterior (aviso en el `hint` del campo).
3. **`opc()` en el schema:** `z.preprocess(v => (v === '' || v === null ? undefined : v), s.optional())` en todo campo opcional escalar (string, select, number, image). Motivo: Sveltia puede guardar `""` o `null` en los opcionales vacíos, y `z.enum` fallaría. Hay que comprobar con un JSON de prueba que una clave ausente también valida (zod 4).
4. **`imagen` opcional y `imagen_alt` condicional** (`superRefine`), por el alt obligatorio de la constitución. El CMS no expresa la condición: lo dice el `hint` y el build la hace cumplir.
5. **`titulo_corto`:** los títulos reales son largos ("Extintor portátil americano PQS-ABC con certificación UL") y el menú necesita "PQS-ABC UL". Es opcional, con `titulo` como respaldo.
6. **Especificaciones como lista `{grupo, nombre, valor}`**, no como tabla markdown: el editor de tablas del CMS es incómodo, y así las capacidades con datos distintos (2 kg y 4 kg) o los modelos de accesorios salen en tablas separadas sin un modelo nuevo.
7. **`capacidades` también sirve para los modelos** de accesorios (pedestales, gabinetes, conos): es lo que el cliente elige al cotizar. Se mantiene el nombre de §4 y se cambia solo la etiqueta del CMS ("Capacidades o modelos").
8. **Filtro solo por clase de fuego** (motivo en spec §3). Radios nativos: el teclado y la semántica vienen gratis, sin ARIA a mano.
9. **Cotización = formulario GET a `/cotizacion/`** y no un botón muerto. Es el mismo marcado que la fase 3 mejora con JS, y le deja un respaldo sin JS (leer la query).
10. **JSON-LD en el `body`** (lo emite cada componente o página): así `Base.astro` no cambia. Se escapa con `JSON.stringify(x).replace(/</g, '\\u003c')`.
11. **Markdown con `marked`** (ya está en la constitución). `shortcut: sin sanear el HTML porque solo escriben quienes tienen acceso al repo; sanear si se abren editores externos.`
12. **Comprobador de enlaces propio** (unas 40 líneas, sin dependencia): recorre `dist/**/*.html`, toma `href` y `src` que empiezan por `/` (no por `//`), quita la query y el hash, y resuelve `X/` → `dist/X/index.html` y `X` → `dist/X`. Si algo no resuelve, lista los enlaces rotos con la página de origen y sale con código 1. Se encadena en `build` al final (T20) porque hasta que el menú y las páginas nuevas existan el build fallaría.
13. **Tests con `node --test`** (lo que ya usa el repo), no Vitest: la constitución nombra Vitest, pero la fase 1 ya usa el runner de Node y no hace falta otra dependencia. `"test": "node --test \"src/**/*.test.ts\" \"scripts/*.test.mjs\""`.
14. **Imágenes:** se descargan solo las 5 con URL fijada en `catalogo.md`. Las demás quedan sin `imagen` (estado tipográfico) hasta que el cliente las suba por el CMS: volver a extraerlas a ciegas puede asignar la foto equivocada.
15. **Slugs del CMS:** `identifier_field: titulo` y `slug: '{{slug}}'`, más las opciones globales `slug: { encoding: ascii, clean_accents: true }`. Las entradas semilla tienen nombres cortos puestos a mano; las nuevas toman el título en kebab. El slug se fija al crear la entrada: cambiar el título no cambia la URL.

## Tabla de slugs (manda sobre `navegacion.ts`)
Categorías (`orden`): `extintores` 1 "Extintores" · `certificados-ul` 2 "Certificados UL" · `accesorios` 3 "Accesorios" · `senalizacion-y-emergencia` 4 "Señalización y emergencia".

| Archivo (`productos/`) | categoria | titulo | titulo_corto |
|---|---|---|---|
| `pqs-abc` | extintores | Extintor portátil asiático PQS-ABC | PQS-ABC |
| `co2-bc` | extintores | Extintor de gas carbónico CO2-BC asiático | CO2-BC |
| `automatico-pqs-abc` | extintores | Extintor automático asiático PQS-ABC | Automático PQS-ABC |
| `rodante` | extintores | Extintor rodante asiático PQS-ABC | Rodante |
| `pqs-abc-ul` | certificados-ul | Extintor portátil americano PQS-ABC con certificación UL | PQS-ABC UL |
| `co2-bc-ul` | certificados-ul | Extintor portátil americano CO2-BC con certificación UL | CO2-BC UL |
| `rodante-ul` | certificados-ul | Extintor rodante americano PQS-ABC con certificación UL | Rodante UL |
| `halotron` | certificados-ul | Extintor portátil americano halotron tipo ABC con certificación UL | Halotron |
| `acetato-de-potasio-k` | certificados-ul | Extintor portátil americano de acetato de potasio clase K con certificación UL | Acetato de potasio K |
| `agua-presurizada` | certificados-ul | Extintor portátil americano de agua presurizada tipo A con certificación UL | Agua presurizada |
| `agua-pulverizada` | certificados-ul | Extintor portátil americano de agua desionizada (pulverizada) tipo AC con certificación UL | Agua pulverizada |
| `espuma-quimica` | certificados-ul | Extintor portátil americano de espuma química tipo AB con certificación UL | Espuma química |
| `pedestales` | accesorios | Pedestales metálicos para extintores portátiles | Pedestales |
| `gabinetes` | accesorios | Gabinetes para extintores | Gabinetes |
| `conos-de-seguridad` | senalizacion-y-emergencia | Conos de seguridad y barra retráctil | Conos de seguridad |
| `luces-de-emergencia` | senalizacion-y-emergencia | Luces de emergencia | Luces de emergencia |

Servicios: `recarga-de-extintores` (Mantenimiento, "Recarga de extintores") · `uso-y-manejo-de-extintores` (Capacitaciones, "Capacitación en uso y manejo de extintores", corto "Uso y manejo de extintores") · `primeros-auxilios` (Capacitaciones, "Capacitación en primeros auxilios", corto "Primeros auxilios").

Diferencias con el menú de la fase 1: `automatico-fire-ball` pasa a `automatico-pqs-abc` (la ficha real no dice "Fire-Ball"), y `agua-y-espuma` se divide en tres fichas. Sin ficha real, y por tanto fuera del menú: válvulas y manómetros, mangueras, señales de seguridad, cinta antideslizante; servicios de mantenimiento, control e inspección, señalización y luces de emergencia (el grupo Instalaciones queda vacío y no sale).

## Preguntas para el usuario
1. ¿Se crean las fichas sin datos (válvulas y manómetros, mangueras, señales, cinta antideslizante y 4 servicios) con solo el título y un resumen que el cliente complete, o se quedan fuera hasta tener contenido? (Por defecto: fuera.)
2. Fotos: faltan las de 11 productos y los 3 servicios. ¿Las sube el cliente desde el CMS o se vuelven a extraer de Google Sites con revisión humana?
3. Datos contradictorios de la fuente: el cono retráctil (45 o 60 cm), la barra (2.2 o 2.30 m) y el PQS-ABC (el texto general dice alcance de 2 a 3 m y descarga de 10 a 20 s; las tablas por capacidad, 3 a 4 m y 25 s). La semilla usa los valores del cuerpo y de las tablas. ¿Son correctos?
4. ¿Qué productos son destacados? (Por defecto: PQS-ABC y CO2-BC, los únicos con datos completos y foto.)
5. Acetato de potasio: ¿las marcas Buckeye, Amerex, Badger y "asiático" son opciones que se cotizan por separado? (Por defecto: solo se mencionan en la descripción, sin opciones.)
