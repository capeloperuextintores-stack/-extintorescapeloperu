# Plan de la fase 4

## Decisiones
1. **Home editable = colección `inicio` + datos derivados.** Solo los textos propios del home viven en `paginas/inicio.json`; credenciales, dirección, horario, catálogo y servicios se leen de donde ya están (una sola fuente por dato).
2. **Dos colecciones de un archivo, no una `paginas` con unión.** Un schema por forma: `inicio` = `glob({ pattern: 'inicio.json', base: './src/content/paginas' })` y `nosotros` = `glob({ pattern: 'nosotros.json', ... })`. Tipos limpios; en Sveltia sigue siendo una colección `paginas` de tipo `files` con dos archivos. Se leen con `getEntry('inicio', 'inicio')` y `getEntry('nosotros', 'nosotros')`.
3. **El selector de clase de fuego entra en el héroe** (columna derecha), en lugar de la composición decorativa de pictogramas del contract. Motivo (Persuade): la acción del visitante en su forma de trabajo, no un dibujo. Enlaza a `/productos/?clase=A|B|C|K`, que `FiltroClases` ya lee. La foto opcional (`inicio.imagen`) va a la banda de recarga. El bloque 3 del STORY queda absorbido por el héroe.
4. **"Programar recarga"** enlaza a `/cotizacion/?tipo=servicio&slug=<id>`, con `<id>` = primer servicio del grupo Mantenimiento según `ordenar()`. La página de cotización ya valida y agrega por query; si no existe, el botón enlaza a `/servicios/`.
5. **Destacados:** productos con `destacado: true` ordenados con `ordenar()`; si hay menos de 2, se completan con los primeros por orden hasta 4. El primero grande (`TarjetaProducto`), el resto en lista compacta (título, clases de fuego, enlace).
6. **Año de fundación en ajustes** (`fundacion: 2007`): lo usan home, Nosotros y la línea de apoyo; es dato de empresa.
7. **Contacto sin mapa embebido:** enlace "Ver en Google Maps" por dirección (`maps_url`). Un iframe de Google pesa ~1 MB y pone cookies de terceros; una imagen estática exige API key o una captura con licencia dudosa. Se puede añadir después (pregunta abierta).
8. **Formulario de contacto = mismo patrón que /cotizacion/:** `novalidate`, error junto al campo, `aria-invalid` + `aria-describedby`, foco en el campo, `window.open(url, '_blank', 'noopener')` y, tras enviar, un aviso con el enlace de respaldo `[data-enlace-wa]` por si el navegador bloquea la ventana. La lógica del texto es una función pura con test. Sin guardar en `localStorage`.
9. **Interés** = `<select>` con `optgroup` "Productos" (títulos de categorías por orden) y "Servicios" (títulos de servicios por orden) + "Otro". Valor = título.
10. **Blog sin paginación ni RSS.** Con 3 posts no hace falta; RSS añadiría `@astrojs/rss` para un público que no usa lectores. `// shortcut: sin paginación; paginar cuando haya más de 24 posts.`
11. **Fechas:** `Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeZone: 'UTC' })`. `z.coerce.date('2026-12-24')` es medianoche UTC; sin `timeZone: 'UTC'` en Lima saldría el día anterior.
12. **Galería en una sola página**, un `<section id="<album>">` por álbum. Sin visor: cada foto es `<a href="<imagen>">` a la imagen original (zoom nativo, cero JS, sin modal). `// shortcut: una página; dividir en /galeria/[album]/ con más de 8 álbumes o 80 fotos.`
13. **Fotos sin dimensiones conocidas** (son rutas de texto, no `astro:assets`): `width="800" height="600"` + `aspect-ratio: 4/3` y `object-cover` para reservar el hueco (sin CLS).
14. **Video lite:** `<a href="https://www.youtube.com/watch?v=ID" data-video="ID">` con la miniatura `https://i.ytimg.com/vi/ID/hqdefault.jpg` (`loading="lazy"`, sin cookies) y un icono de play. Al clic, el script cambia el enlace por `<iframe src="https://www.youtube-nocookie.com/embed/ID?autoplay=1" title="<titulo>" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen>` y le pasa el foco. Sin JS, el enlace funciona.
15. **El ID de YouTube** sale de la URL con `idYouTube(url)` (acepta `youtube.com/watch?v=`, `youtu.be/`, `youtube.com/shorts/`, `youtube.com/embed/`; devuelve `null` si no). El schema la usa en un `superRefine`: URL inválida → build roto.
16. **SEO en `Base.astro`:** `canonical` y Open Graph con `new URL(Astro.url.pathname, Astro.site)`; `og:image` por defecto `/logo-capelo.png` (prop `imagen` para posts con imagen). Prop `tipo: 'website' | 'article'`.
17. **LocalBusiness** con `localBusiness(sitio)` en `src/lib/seo.ts`: `name`, `legalName`, `url`, `logo`, `telephone` (+51 y el primer teléfono sin espacios), `email`, `address` (`streetAddress` = dirección principal completa, `addressLocality: 'Independencia'`, `addressRegion: 'Lima'`, `addressCountry: 'PE'`; `// shortcut: localidad fija; pasarla a ajustes si cambia de distrito`), `openingHoursSpecification` desde `horario` con `horarioSchema()` y `sameAs` (redes definidas). `horarioSchema` reconoce días ("Lunes a viernes", "Sábado", "Domingo", "Lunes a sábado"…) y horas "8:30 am – 6:00 pm" (guion, en dash o "a"); la entrada que no entienda se omite, nunca rompe el build.
18. **`Base.astro` gana `completo?: boolean`:** sin contenedor ni padding en `main`, para las bandas a todo el ancho del home. Las demás páginas no cambian.
19. **`FichaDatos.astro`** (OWN-WORLD, la tarjeta de control): `<dl>` con rejilla fina de 1px `linea`, etiqueta ≥ 1.0625rem semibold `marca` con mayúscula inicial normal, valor en `tabular-nums`, enlace opcional por fila. Lo usan home, Nosotros y Contacto.
20. **Galería sin contenido real:** si `referencias/capelo/galeria.md` no existe al ejecutar T10, no se crea ningún álbum y `/galeria/` muestra el estado vacío (Astro solo avisa si la carpeta está vacía). T10 queda pendiente hasta que exista el archivo.
21. **Sin dependencias nuevas.** `marked` ya está instalado.

## Campos (schema zod ↔ Sveltia, 1:1)
`opc()` y `conAlt` son los de `content.config.ts`. `*` = obligatorio.

**ajustes** (añadir): `fundacion` `z.number().int()` * ↔ `{ name: fundacion, label: Año de fundación, widget: number, value_type: int }`.

**inicio** (files `paginas` → `inicio`): `seo_titulo` opc string · `seo_descripcion` opc string (text) · `heroe_titulo` * string · `heroe_apoyo` * string · `heroe_texto` opc string (text) · `recarga_titulo` * string · `recarga_texto` * string (markdown, `richtext`) · `imagen` opc · `imagen_alt` opc (`conAlt`) · `cotizar_texto` * string · `cierre_titulo` * string · `cierre_texto` opc string.

**nosotros** (files `paginas` → `nosotros`): `seo_descripcion` opc · `titulo` * · `presentacion` * (markdown, `richtext`) · `mision` * (text) · `vision` * (text) · `valores` * `z.array(z.string()).min(1)` (list) · `imagen` opc · `imagen_alt` opc (`conAlt`).

**blog** (folder `src/content/blog`, `create: true`, `slug: '{{slug}}'`, `sortable_fields: [fecha, titulo]`): `titulo` * · `fecha` * `z.coerce.date()` (`widget: datetime`, `time_format: false`, `format: 'YYYY-MM-DD'`; comprobar en Context7 las opciones de datetime de Sveltia) · `resumen` * `z.string().max(160)` (text con `pattern` ≤ 160) · `imagen` opc · `imagen_alt` opc (`conAlt`) · `autor` opc · `cuerpo` * (markdown, `richtext`) · `borrador` `z.boolean().optional()` (boolean, `default: false`).

**galeria** (folder `src/content/galeria`, igual que blog, `sortable_fields: [fecha, titulo]`): `titulo` * · `fecha` * `z.coerce.date()` · `descripcion` opc (text) · `fotos` `z.array(z.object({ imagen: z.string(), alt: z.string().min(1), pie: opc(z.string()) })).default([])` (list, `required: false`; dentro `imagen` image *, `alt` string *, `pie` string opc) · `videos` `z.array(z.object({ titulo: z.string(), url: z.string() })).default([])` (list, `required: false`; `url` con `pattern: ['^https://(www\.|m\.)?(youtube\.com|youtu\.be)/', 'Enlace de YouTube']`). `superRefine`: al menos una foto o un video; cada `url` con `idYouTube(url) !== null`.

## Archivos
| Archivo | Cambio |
|---|---|
| `src/content.config.ts` | colecciones `inicio`, `nosotros`, `blog`, `galeria`; `fundacion` en ajustes |
| `src/content/ajustes/sitio.json` | `"fundacion": 2007` |
| `public/admin/config.yml` | colecciones `paginas` (files), `blog`, `galeria`; campo `fundacion` |
| `src/lib/contacto.ts` (+ test) | `mensajeContacto(datos, urlWeb)` |
| `src/lib/seo.ts` (+ test) | `horarioSchema()`, `localBusiness()`, `jsonLd()` (stringify con `<` escapado, como en `MigasDePan`) |
| `src/lib/youtube.ts` (+ test) | `idYouTube()` |
| `src/lib/fecha.ts` | `fechaLarga(d)` (decisión 11) |
| `src/layouts/Base.astro` | canonical, OG, props `imagen`, `tipo`, `completo` |
| `src/components/FichaDatos.astro` | bloque de datos (decisión 19) |
| `src/components/VideoYouTube.astro` | lite embed (decisión 14) |
| `src/content/paginas/inicio.json`, `nosotros.json` | semilla |
| `src/content/blog/*.json` | 3 posts |
| `src/content/galeria/*.json`, `public/images/uploads/galeria/*` | desde `referencias/capelo/galeria.md` |
| `src/pages/index.astro`, `nosotros.astro`, `contacto.astro`, `blog.astro`, `blog/[slug].astro`, `galeria.astro` | páginas |
| `src/scripts/contacto.ts` | comportamiento del formulario |

## Contrato de marcado de /contacto/ (T13 ↔ T14)
`<script type="application/json" id="contacto-datos">` con `{ "whatsapp": "...", "urlWeb": "https://extintorescapeloperu.com/contacto/" }` · `form#contacto-form` (`novalidate`) · `#contacto-nombre`, `#contacto-telefono`, `select#contacto-interes`, `textarea#contacto-mensaje` · `#contacto-nombre-error` (`hidden`, enlazado por `aria-describedby`) · `[data-contacto-enviado]` (`hidden`) con `a[data-enlace-wa]` · `[data-contacto-estado]` (`role="status"`).

## API de las funciones puras
```ts
// src/lib/contacto.ts
export interface DatosContacto { nombre: string; telefono: string; interes: string; mensaje: string }
export function mensajeContacto(d: DatosContacto, urlWeb: string): string
// src/lib/youtube.ts
export function idYouTube(url: string): string | null   // ID de 11 caracteres [A-Za-z0-9_-]
// src/lib/seo.ts
export function horarioSchema(h: { dias: string; horas: string }[]): { '@type': 'OpeningHoursSpecification'; dayOfWeek: string[]; opens: string; closes: string }[]
export function localBusiness(sitio: SitioSeo, url: string): Record<string, unknown> // SitioSeo = tipo estructural con los campos usados
export function jsonLd(obj: unknown): string
```
