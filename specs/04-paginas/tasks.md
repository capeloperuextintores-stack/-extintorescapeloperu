# Tareas de la fase 4: páginas

Lee antes `spec.md` y `plan.md` de esta carpeta. Las tareas de un mismo grupo no comparten archivos y pueden ir en paralelo. Impeccable = `~/.claude/plugins/marketplaces/impeccable/plugin/skills/impeccable/reference/`. En toda tarea de UI aplica además `harden.md` y las prohibiciones de la constitución §4.2 (sin eyebrows, sin numeración 01/02/03, sin métrica-héroe, sin rejilla de icono+título+texto, sin `border-left` de color). Solo tokens existentes. Contenedor `mx-auto max-w-7xl px-4 sm:px-6 lg:px-8`; secciones `py-16 lg:py-24`. Markdown con `marked` y la clase `.prosa`, como en `servicios/[servicio].astro`. JSON-LD con `jsonLd()` de `src/lib/seo.ts`. Ningún precio ni emoji. Datos de empresa solo de ajustes o de `referencias/capelo/datos-empresa.md`.

## Grupo A (sin dependencias, salvo T01 después de T05)

**[x] T01. Schemas** · `src/content.config.ts`, `src/content/ajustes/sitio.json`
Añade las colecciones `inicio`, `nosotros`, `blog` y `galeria` y el campo `fundacion` de ajustes exactamente como en plan §"Campos" (reutiliza `opc()` y `conAlt`; el `superRefine` de galería importa `idYouTube` de `./lib/youtube.ts`, así que **T01 empieza cuando T05 esté hecha**; no toques ese archivo). Exporta las cuatro en `collections`. Añade `"fundacion": 2007` a `sitio.json`.
Hecho cuando: `npm run check` pasa; con un JSON temporal de blog sin `titulo`, o una foto de galería sin `alt`, `npm run build` falla con error de schema (y se borra el temporal).

**[x] T02. Colecciones del CMS** · `public/admin/config.yml`
Añade `fundacion` en Ajustes; una colección `paginas` (label "Páginas", tipo `files`) con `inicio` (`src/content/paginas/inicio.json`) y `nosotros`; las colecciones de carpeta `blog` (label "Blog", `label_singular` "Artículo") y `galeria` (label "Galería", `label_singular` "Álbum"), con los campos 1:1 del plan, `hint` en los alt ("Describa la foto para quien no la ve") y en `url` de video. Antes, consulta en Context7 las opciones de `datetime` de Sveltia CMS.
Hecho cuando: cada campo del schema de T01 tiene su campo en `config.yml` con el mismo `name` y obligatoriedad, y en `npm run dev` `/admin/index.html` carga sin errores de config en la consola.

**[x] T03. Mensaje de contacto** · `src/lib/contacto.ts`, `src/lib/contacto.test.ts`
Implementa `mensajeContacto` (plan §"API") con el formato exacto de spec §"Formato". Tests `node:test`: (a) el ejemplo de la spec, carácter por carácter; (b) solo nombre: sin líneas de Teléfono, Interés ni Mensaje; (c) campos con solo espacios se omiten y los valores se recortan; (d) un mensaje con salto de línea lo conserva.
Hecho cuando: `npm test` pasa con esos casos.

**[x] T04. SEO y fechas** · `src/lib/seo.ts`, `src/lib/seo.test.ts`, `src/lib/fecha.ts`
`horarioSchema`, `localBusiness`, `jsonLd` según plan, decisión 17 y §"API" (`jsonLd` reemplaza `<` por `<`). `fechaLarga(d: Date)` con la decisión 11. Tests: (a) `[{dias:'Lunes a viernes',horas:'8:30 am – 6:00 pm'},{dias:'Sábado',horas:'8:30 am – 4:00 pm'}]` da `Monday…Friday 08:30–18:00` y `Saturday 08:30–16:00`; (b) "12:00 pm" → `12:00` y "12:00 am" → `00:00`; (c) una entrada ilegible se omite sin lanzar; (d) `localBusiness` con el `sitio.json` real tiene `telephone: '+51954150054'`, `address.addressCountry: 'PE'` y 4 `sameAs`; (e) `jsonLd({a:'</script>'})` no contiene `</script>`; (f) `fechaLarga(new Date('2026-12-24'))` contiene "24 de diciembre de 2026".
Hecho cuando: `npm test` pasa.

**[x] T05. ID de YouTube** · `src/lib/youtube.ts`, `src/lib/youtube.test.ts`
`idYouTube` (decisión 15). Tests: `watch?v=ID&t=10`, `youtu.be/ID?si=x`, `shorts/ID`, `embed/ID`, `m.youtube.com/watch?v=ID` → `ID`; `https://vimeo.com/1`, `https://youtube.com/@canal` y texto suelto → `null`; un ID de 10 caracteres → `null`.
Hecho cuando: `npm test` pasa.

**[x] T06. Base con SEO** · `src/layouts/Base.astro` · Impeccable: `layout.md`
Props nuevas `imagen?: string`, `tipo?: 'website' | 'article'` y `completo?: boolean` (decisiones 16 y 18). En `<head>`: `canonical`, `og:title`, `og:description`, `og:type`, `og:url`, `og:image` (absoluta), `og:locale` `es_PE`, `og:site_name` y `twitter:card` `summary_large_image` si hay `imagen`, `summary` si no. Con `completo`, `main` queda sin `max-w`/padding.
Hecho cuando: `npm run build` pasa; `dist/productos/index.html` tiene `rel="canonical"` con `https://extintorescapeloperu.com/productos/` y los 6 `og:` obligatorios; las páginas existentes se ven igual.

**[x] T07. Bloque de datos** · `src/components/FichaDatos.astro` · Impeccable: `typeset.md`, `layout.md`
Props `titulo?: string`, `filas: { etiqueta: string; valor: string | string[]; href?: string | string[] }[]`, `horizontal?: boolean` (desde `lg`, cada fila es una columna con la etiqueta encima y líneas verticales de 1px), `oscuro?: boolean` (sobre `marca`: texto blanco, etiquetas `llama`, líneas blancas al 25 %, clase `sobre-marca`). `<dl>` en rejilla de 2 columnas (etiqueta | valor) con líneas de 1px entre filas, sin sombras ni iconos; valores en `tabular-nums`; varios valores = uno por línea; con `href`, enlace subrayado con área táctil de 44 px. Decisión 19.
Hecho cuando: `npm run check` pasa y la tarea T12 (o una página temporal) lo muestra legible a 360 px sin scroll horizontal.

**[x] T08. Video lite** · `src/components/VideoYouTube.astro` · Impeccable: `harden.md`, `animate.md`
Props `id`, `titulo`. Decisión 14: enlace con miniatura (`width="480" height="360"`, `alt=""` y el título como texto visible debajo), icono de play SVG en `Icono.astro` si ya existe uno o inline, `aria-label="Reproducir video: <titulo>"`. `<script>` único que inicializa todos `[data-video]`: en `click` (sin teclas modificadoras) `preventDefault`, crea el `iframe` (16:9, `w-full`) y le pasa el foco.
Hecho cuando: `npm run check` pasa; en dev la página no pide nada a `youtube.com` ni a `youtube-nocookie.com` hasta el clic (pestaña Red); tras el clic, el iframe es de `youtube-nocookie.com`.

## Grupo B (depende de T01)

**[x] T09. Semilla de páginas** · `src/content/paginas/inicio.json`, `src/content/paginas/nosotros.json`
`inicio`: `heroe_titulo` "Extintores, recarga y mantenimiento en Lima"; `heroe_apoyo` "Desde 2007 · NTP 350.043 · NFPA 10"; `heroe_texto` (una frase: venta, recarga y mantenimiento para empresas y hogares, con local en Independencia); `recarga_titulo` y `recarga_texto` (2 párrafos: ciclo de mantenimiento anual, recarga tras cada uso, tarjeta de control con la fecha, según NTP 350.043 y NFPA 10, sin cifras ni promesas); `cotizar_texto` "Elija lo que necesita, agréguelo a su lista y envíela por WhatsApp."; `cierre_titulo` "¿Tiene una inspección cerca?"; `cierre_texto` corto. `nosotros`: `titulo` "Extintores desde 2007, en Independencia"; `presentacion`, `mision` y `vision` reescritas desde `datos-empresa.md` con el tono de PRODUCT.md (trato de usted, sin "excepcional", "innovadores" ni "líder" sin pruebas; la visión como aspiración: "ser una empresa de referencia…"); `valores` ["Profesionalismo", "Puntualidad", "Seguridad", "Confianza"]. Sin `imagen`.
Hecho cuando: `npm run build` pasa y los textos no contienen datos ausentes de `datos-empresa.md` (revisión del revisor).

**[x] T10. Semilla del blog** · `src/content/blog/clases-de-fuego-que-extintor-elegir.json`, `src/content/blog/cada-cuanto-recargar-un-extintor.json`, `src/content/blog/como-usar-un-extintor-metodo-pass.json` (3 archivos: semilla justificada)
Fechas 2026-12-01, 2026-12-08 y 2026-12-15; sin autor ni imagen; `borrador: false`; resumen ≤ 160; cuerpo de 350–600 palabras en markdown con `##`. Contenido general y verificable: (1) clases A, B, C, D y K (las de `src/lib/clases-fuego.ts`), qué agente cubre cada una (PQS ABC: A, B y C; CO2: B y C; acetato de potasio: K), y que nunca se usa agua sobre C ni sobre K; enlace a `/productos/?clase=A`. (2) Según NFPA 10 y NTP 350.043: inspección visual mensual por el usuario (manómetro en verde, precinto, pasador, etiqueta), mantenimiento anual por una empresa especializada, recarga tras cada uso aunque sea parcial y cuando el mantenimiento lo indique, prueba hidrostática periódica (NFPA 10: cada 5 años CO2 y agua; cada 12 años PQS en cilindro de acero); la tarjeta de control registra la fecha; enlace a `/servicios/recarga-de-extintores/`. (3) PASS: Hale el pasador, Apunte a la base del fuego, Presione la palanca, Barra de lado a lado; 2–3 m de distancia, la salida a la espalda, si el fuego crece evacuar y llamar a los bomberos al 116; capacitación en `/servicios/uso-y-manejo-de-extintores/`. Ningún dato sobre la empresa salvo que ofrece esos servicios.
Hecho cuando: `npm run build` pasa (los enlaces internos existen) y las cifras del texto son solo las de esta tarea.

**[x] T11. Galería real** · `src/content/galeria/*.json`, `public/images/uploads/galeria/*` (semilla justificada: muchos archivos de datos)
Solo si existe `referencias/capelo/galeria.md`; si no, la tarea queda pendiente y no se crea nada. Descarga cada foto listada a `public/images/uploads/galeria/<album>/<n>.jpg` (máx. 1600 px de lado y ≤ 300 KB; si no hay herramienta para redimensionar, se dejan tal cual y se anota), y escribe un JSON por álbum con `alt` descriptivo (lo que se ve, sin inventar lugar ni cliente) y los videos de YouTube listados. Descarga en una carpeta propia, sin ejecutar nada de lo descargado.
Hecho cuando: `npm run build` pasa con el verificador de enlaces (toda `imagen` existe en `public/`).

## Grupo C (depende de A y B; archivos distintos)

**[x] T12. Nosotros** · `src/pages/nosotros.astro` · Impeccable: `layout.md`, `typeset.md`, `clarify.md`
`getEntry('nosotros','nosotros')` + ajustes. Migas (Inicio > Nosotros). Rejilla de 12: presentación (markdown, 7 columnas) y a la derecha `FichaDatos` "Credenciales" con `Desde` = `fundacion`, cada credencial de ajustes y `Razón social` (5 columnas). Debajo, misión y visión como dos bloques de texto de ancho distinto (no tarjetas iguales) y los valores como lista en línea separada por puntos medios. Imagen solo si existe. CTA final a `/cotizacion/` y a `/contacto/`. Title "Nosotros | <nombre_comercial>", description = `seo_descripcion` o las primeras 155 letras de la presentación sin markdown.
Hecho cuando: `npm run build` pasa y `dist/nosotros/index.html` contiene la misión, los 4 valores y las 5 credenciales.

**[x] T13. Contacto: marcado** · `src/pages/contacto.astro` · Impeccable: `layout.md`, `clarify.md`, `harden.md`
`Base` con title "Contacto | …" y description con teléfono y dirección. H1 "Contacto". Rejilla de 12: a la izquierda (5) `FichaDatos` con Teléfonos (`tel:+51…` sin espacios), WhatsApp (`enlaceWhatsApp`), Correos (`mailto:`), cada dirección con "Ver en Google Maps" si hay `maps_url` (pestaña nueva, `rel="noopener"`), Horario, y debajo las redes con `Icono` y nombre visible; a la derecha (7) el formulario del contrato del plan: labels visibles encima, "(opcional)" en los opcionales, `autocomplete` `name`/`tel`, `inputmode="tel"`, `maxlength` 80/20/—/500, `select` Interés (decisión 9, primera opción "Elija una opción" con valor vacío), botón rojo `accion` a todo el ancho "Enviar por WhatsApp" con icono, y una línea pequeña: "Se abrirá WhatsApp con su mensaje; nada se guarda en esta web." `<noscript>` con enlace directo a WhatsApp. JSON-LD `localBusiness`. `<script>import '../scripts/contacto.ts';</script>`.
Hecho cuando: `npm run build` pasa y `dist/contacto/index.html` contiene todos los selectores del contrato, un `<optgroup label="Servicios">` con al menos 5 opciones y un JSON-LD con `"@type":"LocalBusiness"`.

**[x] T14. Contacto: comportamiento** · `src/scripts/contacto.ts` · Impeccable: `harden.md`, `clarify.md`
Decisión 8 con `mensajeContacto` y `enlaceWhatsApp`. `submit`: si Nombre vacío, texto "Escriba su nombre para que sepamos a quién responder.", `aria-invalid`, foco y fin; si no, `window.open(url,'_blank','noopener')`, muestra `[data-contacto-enviado]` con `[data-enlace-wa]` = url y anuncia "Se abrió WhatsApp." en `[data-contacto-estado]`. En `input` del nombre con texto, se quita el error.
Hecho cuando: `npm run check` pasa y en dev se cumple el criterio 6 de la spec.

**[x] T15. Blog: listado** · `src/pages/blog.astro` · Impeccable: `layout.md`, `typeset.md`
`getCollection('blog', ({data}) => !data.borrador)` ordenado por fecha descendente. H1 "Blog" y una línea de para qué sirve. Lista editorial (no tarjetas iguales): el más reciente más grande (título h2, fecha con `<time datetime>` y `fechaLarga`, resumen, imagen si hay); el resto en filas con fecha a la izquierda en `tabular-nums` y título + resumen. Estado vacío: "Pronto publicaremos guías sobre extintores." `// shortcut` de la decisión 10.
Hecho cuando: `npm run build` pasa y `dist/blog/index.html` enlaza a los 3 posts en orden descendente.

**[x] T16. Blog: artículo** · `src/pages/blog/[slug].astro` · Impeccable: `typeset.md`, `layout.md`
`getStaticPaths` sobre los publicados. `Base` con `tipo="article"`, title "<titulo> | Blog | …", description = resumen, `imagen` si hay. Migas (Inicio > Blog > título). H1, fecha, autor si hay, imagen con alt, cuerpo en `.prosa` con medida 68ch. Al final, un bloque CTA corto a `/cotizacion/` y WhatsApp, y enlaces a los otros posts. JSON-LD `BlogPosting` (`headline`, `datePublished` ISO, `description`, `image` si hay, `author` = persona si hay `autor` o la organización, `publisher` = organización con logo, `mainEntityOfPage`).
Hecho cuando: `npm run build` pasa; existen los 3 `dist/blog/<slug>/index.html`; con un post temporal `borrador: true` no se genera su página ni sale en `/blog/` (y se borra el temporal).

**[x] T17. Galería** · `src/pages/galeria.astro` · Impeccable: `layout.md`, `harden.md`
Álbumes por fecha descendente; si hay más de uno, un índice de enlaces de ancla arriba. Cada álbum: `<section id="<id>">` con h2, fecha, descripción, rejilla de fotos (2 columnas en móvil, 3 en `md`, 4 en `lg`; `figure` con `pie` si hay) según decisiones 12 y 13, y los videos con `VideoYouTube` (`idYouTube(url)!`) en 1–2 columnas. Estado vacío con enlaces a YouTube, Facebook, Instagram y TikTok de ajustes.
Hecho cuando: `npm run build` pasa; sin álbumes se ve el estado vacío; con un álbum temporal de 1 foto existente y 1 video, cada `img` tiene `alt`, `loading="lazy"`, `width` y `height` (y se borra el temporal si T11 no creó ninguno).

**[x] T18. Inicio** · `src/pages/index.astro` · Impeccable: `layout.md`, `typeset.md`, `colorize.md`, `clarify.md`; spec de fundación §6 (Direction contract) y `mode-persuade.md`
`Base completo` con title/description de `inicio` o ajustes. Bloques del criterio 3 de la spec, con las decisiones 3, 4 y 5:
1. Héroe `bg-marca sobre-marca` a todo el ancho, rejilla 12 (7 + 5): H1 display condensado (`heroe_titulo`), `heroe_apoyo` en `llama`, `heroe_texto`, botón rojo "Cotizar por WhatsApp" (el mayor de la página, `enlaceWhatsApp`) y "Ver extintores" (borde blanco, `/productos/extintores/`). A la derecha, el selector "¿Qué fuego debe cubrir?": 4 enlaces grandes (≥ 56 px de alto) con `ClaseFuego`, la letra y la descripción de `CLASES_FUEGO` (A, B, C, K), a `/productos/?clase=X`. En 360×640 el H1 y el botón rojo quedan sobre el pliegue: el selector va debajo.
2. Franja de prueba sobre `superficie` con `FichaDatos` en horizontal en `lg` (Desde `fundacion` + credenciales) y enlace "Conozca la empresa" a `/nosotros/`.
3. Catálogo: h2 "Extintores y accesorios", enlaces a las categorías (fila de texto con su número de productos en `tabular-nums`) y destacados: `TarjetaProducto` grande (columnas 1–7) y el resto en lista compacta (8–12).
4. Banda de recarga `bg-marca sobre-marca`: `recarga_titulo`, `recarga_texto` (markdown), la `norma` del servicio de recarga si existe, imagen si existe, CTA rojo "Programar recarga" (decisión 4). Debajo, sobre `papel`, los demás servicios como listas de enlaces bajo los títulos de grupo (Mantenimiento, Capacitaciones, Instalaciones).
5. Cómo se cotiza: `cotizar_texto` en display mediano + enlace a `/cotizacion/`. Sin números grandes.
6. Blog (si hay publicados): los 3 últimos como lista (fecha + título). Galería (si hay fotos): hasta 4 fotos y enlace a `/galeria/`.
7. Dónde estamos: dirección principal, horario y teléfonos con `FichaDatos`, enlace a Maps y a `/contacto/`.
8. Cierre: `cierre_titulo`, `cierre_texto` y botón de WhatsApp. JSON-LD `localBusiness`.
Hecho cuando: `npm run build` pasa; `dist/index.html` contiene el H1 de `inicio.json`, 4 enlaces `/productos/?clase=`, un enlace `/cotizacion/?tipo=servicio&slug=`, al menos una `TarjetaProducto` y el JSON-LD `LocalBusiness`; no hay ningún texto de clase "eyebrow" ni numeración 01/02.

## Grupo D (depende de todo)

**[x] T19. Verificación con navegador** · sin archivos (lo que falle vuelve a su tarea)
`npm test`, `npm run check`, `npm run build`. Con `npm run preview` y el navegador (Playwright o Chrome MCP), sustituyendo antes `window.open` por una función que guarda la URL en `window.__wa`:
1. Home a 360×640: H1 y botón rojo visibles sin scroll; a 1280×800 también el selector y la franja de credenciales. Clic en "Clase K" → `/productos/?clase=K` con el filtro aplicado. "Programar recarga" agrega la recarga y el contador del header sube. "Agregar a cotización" en la tarjeta destacada funciona.
2. Contacto: enviar vacío (error, `aria-invalid`, foco, `__wa` indefinido); con los 4 campos, decodificar `__wa` y comparar con el formato de la spec; `[data-enlace-wa]` igual.
3. Blog: listado en orden, ficha con fecha correcta (sin desfase), JSON-LD parseable con `JSON.parse`.
4. Galería: estado vacío o, si hay álbumes, sin peticiones a YouTube antes del clic y iframe `youtube-nocookie.com` después.
5. `og:` y `canonical` en las cinco páginas; JSON-LD `LocalBusiness` en home y contacto, validado con `JSON.parse` y revisado contra schema.org (campos del plan, decisión 17).
6. axe en las cinco páginas sin violaciones; recorrido con teclado de home y contacto; sin scroll horizontal a 360 px; búsqueda de "S/", "precio" y emojis en `src/` vacía.
Hecho cuando: los 6 pasos pasan; se adjuntan capturas del home a 360 y 1280 px y de contacto a 360 px, y la URL de wa.me decodificada.

## Pendientes
- Fotos reales para la galería y el home (local, equipo, flota, capacitaciones).
- Migrar `z.string().url()` a `z.url()` en `content.config.ts`.
- axe en el resto de páginas.
- Confirmar con el cliente: la visión suavizada, el teléfono opcional en contacto y el autor de los posts.
