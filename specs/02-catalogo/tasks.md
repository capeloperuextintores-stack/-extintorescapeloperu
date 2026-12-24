# Tareas de la fase 2: catálogo

Lee antes `spec.md` y `plan.md` de esta carpeta. Grupos: las tareas de un mismo grupo no comparten archivos y pueden ir en paralelo; un grupo empieza cuando terminan sus dependencias. Impeccable = `~/.claude/plugins/marketplaces/impeccable/plugin/skills/impeccable/reference/`. En toda tarea de UI aplica además `mode-persuade.md` y las prohibiciones de la constitución §4.2. Consulta Context7 antes de escribir APIs de Astro o la config de Sveltia.

## Grupo A (sin dependencias)

**[x] T01. Schemas zod** · `src/content.config.ts`
Añade `categorias`, `productos` y `servicios` con `glob({ pattern: '*.json', base: './src/content/<col>' })`, los campos y las opciones exactas de spec §2, `reference('categorias')` para `categoria`, el helper `opc()` (plan, decisión 3) en todo opcional escalar, `resumen: z.string().max(140)` y un `superRefine` "imagen ⇒ imagen_alt" en las tres colecciones. Exporta las cuatro colecciones.
Hecho cuando: `npm run check` pasa; con un JSON temporal en `productos/` que tenga `"imagen": "/x.jpg"` sin `imagen_alt`, `npm run build` falla, y con `"origen": ""` no falla (borra el JSON de prueba al terminar).

**[x] T02. Comprobador de enlaces y scripts** · `scripts/verificar-enlaces.mjs`, `scripts/verificar-enlaces.test.mjs`, `package.json`
Script según plan, decisión 12. Exporta `buscarRotos(dirDist)` → `[{ pagina, enlace }]`, y lo ejecuta si se llama directamente (por defecto, `dist`). Test con `node:test`: crea un `dist` temporal con un enlace bueno (`/a/`), uno roto (`/b/`), `//cdn`, `mailto:`, `#x` y `/a/?q=1#h`, y comprueba que solo `/b/` sale roto. En `package.json`: `npm i marked`, `"test": "node --test \"src/**/*.test.ts\" \"scripts/*.test.mjs\""` y `"enlaces": "node scripts/verificar-enlaces.mjs"`. **No toques `build`** (eso es T20).
Hecho cuando: `npm test` pasa (incluido `sitio.test.ts`) y `marked` está en `dependencies`.

**[x] T03. Lógica pura del catálogo** · `src/lib/catalogo.ts`, `src/lib/catalogo.test.ts`
Sin importar `astro:content` (usa tipos estructurales: `{ id, data }`). Funciones: `ordenar(entradas)` (por `orden` ascendente, sin orden al final, luego por `titulo` con `localeCompare('es')`); `agruparPorCategoria(categorias, productos)` → `Map<idCategoria, producto[]>` con todas las categorías (incluso las vacías) ordenadas, que lanza el error exacto del plan (decisión 2) si un `producto.data.categoria.id` no existe; `megaMenuProductos(categorias, productos)` → `MegaMenu` (título con `href` `/productos/<cat>/`, enlaces de los `en_menu`, texto `titulo_corto ?? titulo`, `verTodos` a `/productos/`); `megaMenuServicios(servicios)` (columnas en el orden del enum, solo los grupos con algún `en_menu`, sin `href` en el título); `relacionados(actual, todos, n = 3)` (los que comparten clave primero, sin el actual) y `agruparEspecificaciones(filas)` → `[{ grupo?: string, filas }]` (primero las que no tienen grupo y después los grupos en orden de aparición). Importa los tipos `MegaMenu` y `Columna` de `navegacion.ts` con `import type`.
Hecho cuando: `npm test` pasa con casos de orden, categoría inexistente (lanza el error), columna vacía de servicios omitida y especificaciones agrupadas.

**[x] T04. Fotos semilla** · `public/images/uploads/` (5 archivos binarios, sin código)
Descarga las 5 URLs de "Imagen principal" que están completas en `referencias/capelo/catalogo.md` (PQS-ABC, CO2-BC, pedestales, gabinetes y señalización) con los nombres `pqs-abc`, `co2-bc`, `pedestales`, `gabinetes` y `conos-de-seguridad`, y la extensión que corresponda al `Content-Type` real. Guárdalas en una carpeta temporal y muévelas solo si los magic bytes son de JPEG, PNG o WebP.
Hecho cuando: existen los 5 archivos, cada uno abre como imagen y pesa más de 5 KB; informa al orquestador de los nombres finales (los usa T11). Si alguna falla, informa cuál y sigue sin ella.

**[x] T05. Pictogramas de clase de fuego** · `src/components/ClaseFuego.astro` · Impeccable: `craft.md`, `colorize.md`
Props: `clase` (A | B | C | D | K), `tamano` (px, por defecto 28) y `etiqueta` (boolean). SVG inline monocromo `marca`: A triángulo, B cuadrado, C círculo, D estrella, K octógono, con la letra centrada en semibold. Con `etiqueta`, el texto visible al lado; sin ella, `role="img"` y `aria-label`. Significados: A "Sólidos comunes (madera, papel, tela)", B "Líquidos y gases inflamables", C "Equipos eléctricos energizados", D "Metales combustibles", K "Aceites y grasas de cocina". Exporta también la constante con los significados para reutilizarla.
Hecho cuando: `npm run check` pasa y el contraste del trazo es ≥ 3:1 sobre `superficie` y `papel`.

**[x] T06. Estilos de contenido** · `src/styles/global.css` · Impeccable: `typeset.md`
`.prosa` (para el HTML de `marked`): medida de 68ch, `h2`/`h3` con más margen arriba que abajo, listas con viñeta, enlaces en `marca` subrayados y tablas con bordes de 1px `linea`. `.tabla-control` (tarjeta de control): rejilla de 1px `linea`, `th` de 1.0625rem semibold en `marca` con mayúscula inicial normal, `td` en `tabular-nums` y `caption` alineado a la izquierda en semibold.
Hecho cuando: `npm run build` pasa y las clases existen en el CSS de `dist/`.

**[x] T07. Migas de pan** · `src/components/MigasDePan.astro` · Impeccable: `layout.md`, `clarify.md`
Prop `items: { texto, href }[]` (el último es la página actual). `<nav aria-label="Migas de pan"><ol>`, separador decorativo `aria-hidden`, el último sin enlace y con `aria-current="page"`, área táctil ≥ 44 px y truncado con elipsis en móvil. Emite el JSON-LD `BreadcrumbList` con URLs absolutas (`new URL(href, Astro.site)`) y el escape del plan (decisión 10).
Hecho cuando: `npm run check` pasa; el JSON-LD es JSON válido con `itemListElement` en posiciones 1..n.

**[x] T08. Formulario "Agregar a cotización"** · `src/components/AgregarCotizacion.astro` · Impeccable: `harden.md`, `clarify.md`, `colorize.md`
Props: `tipo` ('producto' | 'servicio'), `slug`, `titulo`, `opciones: string[] = []` y `variante` ('compacta' | 'amplia'). Marcado exacto de spec §3, con etiquetas que envuelven a su campo (sin ids, porque el componente se repite en la página): "Capacidad u opción" (select), "Cantidad" (number, `min=1`, `max=999`, `required`, `inputmode="numeric"`, tabular-nums) y el botón `accion` "Agregar a cotización" con el icono ShoppingCart de `Icono.astro`. Estados hover, focus-visible, active y disabled; bordes de campo en `borde-campo`. Compacta: el select a todo el ancho y debajo la cantidad (≈ 5rem) más el botón. Amplia: el botón alto (≥ 48 px).
Hecho cuando: `npm run check` pasa; con 0, 1 y 3 opciones el HTML no lleva select, lleva texto fijo con un `input hidden name="opcion"`, o lleva un select de 3 opciones, respectivamente.

## Grupo B (después de A)

**[x] T09. CMS: colecciones del catálogo** · `public/admin/config.yml` · depende de T01
Añade `slug: { encoding: ascii, clean_accents: true }` global y las colecciones `categorias`, `productos` y `servicios`: `folder: src/content/<col>`, `extension: json`, `format: json`, `create: true`, `delete: true`, `identifier_field: titulo`, `slug: '{{slug}}'` y `sortable_fields: [orden, titulo]`. Los campos son 1:1 con T01: mismo `name`, `required: false` en los opcionales, las mismas `options` en los select, `multiple: true` en `clases_fuego`, `relation` con `collection: categorias`, `value_field: '{{slug}}'` y `search_fields`/`display_fields: [titulo]`, `richtext` para markdown, `number` con `value_type: int`, `list` con `field` (lista de strings) o con `fields` (objetos), `file` para `ficha_tecnica` y `pattern: ['^[\s\S]{1,140}$', 'Máximo 140 caracteres']` en `resumen`. Hints: en `imagen_alt` "Obligatorio si hay imagen"; en `categoria` "Si borra una categoría con productos, la web no se actualiza hasta corregirlos"; en `capacidades`, la etiqueta "Capacidades o modelos (se eligen al cotizar)".
Hecho cuando: el YAML es válido; un script de una vez (no se guarda) o la revisión a mano confirma que cada campo del schema está en el config con la misma obligatoriedad, y viceversa; `/admin/index.html` en dev carga sin errores de config en la consola.

**[x] T10. Semilla: categorías y servicios** · `src/content/categorias/*.json` (4) y `src/content/servicios/*.json` (3) · depende de T01 · *excepción al límite de 3 archivos: JSON de datos sin lógica*
Nombres, títulos y `orden` de la tabla del plan; las categorías van sin `descripcion` (no hay dato). En los servicios, copia de `catalogo.md`: el `resumen` (≤ 140, solo con hechos de la ficha), la `descripcion` en markdown ("Qué incluye" como lista, frecuencia y duración si figuran, objetivos), `en_menu: true` y `orden` 1..n dentro del grupo. Sin `norma`, `opciones` ni `imagen`: no hay dato.
Hecho cuando: `npm run build` pasa y cada dato tiene su frase de origen en `catalogo.md`.

**[x] T11. Semilla: extintores, accesorios y señalización** · `src/content/productos/` (8 JSON) · depende de T01 y T04 · *excepción: JSON de datos*
Fichas `pqs-abc`, `co2-bc`, `automatico-pqs-abc`, `rodante`, `pedestales`, `gabinetes`, `conos-de-seguridad` y `luces-de-emergencia` (tabla del plan). Reglas: (1) `clases_fuego`, `agente`, `tipo`, `certificacion` y `origen` solo si los dice la ficha o su nombre (p. ej. "PQS-ABC asiático" ⇒ [A, B, C], PQS, Asiático, Sin certificación); los accesorios y la señalización llevan `tipo` Accesorio o Señalización y nada más que no figure. (2) `capacidades`: las de la ficha (PQS: "2 kg" y "4 kg"; CO2: "2 kg", "5 kg" y "6 kg") o los nombres de modelo (pedestales 6, gabinetes 8 y conos 6). (3) `especificaciones`: los datos comunes sin `grupo` y los propios de cada capacidad o modelo con `grupo` = la capacidad o el modelo; en el PQS-ABC no copies el "texto general" contradictorio (pregunta 3 del plan); en los conos, usa el valor del cuerpo. (4) `descripcion`: descripción, usos recomendados, precauciones y mantenimiento, en markdown. (5) Las fichas sin texto llevan solo `titulo`, `titulo_corto`, `categoria`, `resumen` (que repite los hechos del nombre, p. ej. "Extintor rodante de polvo químico seco PQS-ABC, de procedencia asiática.") y los campos de la regla 1. (6) `imagen` con los nombres que informó T04 y un `imagen_alt` descriptivo; `en_menu: true`; `orden` según la tabla; `destacado: true` solo en `pqs-abc` y `co2-bc`.
Hecho cuando: `npm run build` pasa y la revisión cruzada con `catalogo.md` no encuentra ningún dato inventado.

**[x] T12. Semilla: certificados UL** · `src/content/productos/` (8 JSON) · depende de T01 · *excepción: JSON de datos*
Fichas `pqs-abc-ul`, `co2-bc-ul`, `rodante-ul`, `halotron`, `acetato-de-potasio-k`, `agua-presurizada`, `agua-pulverizada` y `espuma-quimica`, con las mismas reglas que T11. Todas llevan `certificacion: "UL"` y `origen: "Americano"`; las clases y el agente salen del nombre (agua pulverizada ⇒ [A, C], "Agua pulverizada"). Acetato: [K, A], "Acetato de potasio", con las especificaciones del texto (normas, descarga y alcance) y las marcas en la `descripcion`, sin `capacidades`. Sin `imagen` (no está verificada).
Hecho cuando: `npm run build` pasa y la revisión cruzada no encuentra datos inventados.

**[x] T13. Mega-menú desde el contenido** · `src/lib/navegacion.ts`, `src/components/Cabecera.astro`, `src/components/MenuMovil.astro` · depende de T01 y T03 · Impeccable: `layout.md`
En `navegacion.ts` borra `megaMenus` y los helpers `prod` y `serv`, y añade `export async function obtenerMegaMenus()`, que lee las tres colecciones con `getCollection` y devuelve `{ productos: megaMenuProductos(...), servicios: megaMenuServicios(...) }`. Actualiza el comentario de `Columna.href`. Cabecera y MenuMovil: `const megaMenus = await obtenerMegaMenus();`. En MenuMovil, si `col.href` existe, el título es un `<a>` con área táctil ≥ 44 px y el mismo estilo.
Hecho cuando: `npm run check` pasa y `grep -r "pqs-abc" src/lib/navegacion.ts` no da nada. Con la semilla, el menú de Productos de `dist/index.html` tiene 4 títulos enlazados a `/productos/<cat>/`.

**[x] T14. Tarjeta de producto** · `src/components/TarjetaProducto.astro` · depende de T05 y T08 · Impeccable: `layout.md`, `typeset.md`, `craft.md`, `harden.md`
Props: `producto` (`CollectionEntry<'productos'>`) y `categoria` (id). `<article>` en `superficie` con borde de 1px `linea`, radio md y la sombra única, y `data-clases="A B C"` (vacío si no hay clases). Anatomía y estado sin foto de spec §4: el enlace envuelve la foto (o el panel tipográfico, `aria-hidden`) y el `h3`; la imagen lleva `alt=""`, `width`/`height` 800, `loading="lazy"`, `decoding="async"` y `object-contain` en una caja 1:1; el sello "UL" (badge de radio sm y borde `marca`) si es UL; el origen en texto junto a los pictogramas; el resumen en `tinta-suave`; y `AgregarCotizacion` compacta con `capacidades`. `destacado` ⇒ `sm:col-span-2` con la foto a la izquierda y el título en display condensado. Hover: borde `marca` y título subrayado, sin escalar ni mover la tarjeta. Sin capacidades, sin clases ni origen no deja huecos.
Hecho cuando: `npm run check` pasa y, en el build con semilla, la tarjeta de `luces-de-emergencia` no tiene `<img>` ni etiquetas vacías y la de `pqs-abc` tiene la imagen, 3 pictogramas y un select de 2 opciones.

**[x] T15. Tarjeta de servicio** · `src/components/TarjetaServicio.astro` · depende de T08 · Impeccable: `layout.md`, `typeset.md`
Props: `servicio`. Tarjeta horizontal en md+ (apilada en móvil): a la izquierda, la imagen 4:3 si la hay, el `h3` enlazado a `/servicios/<id>/` y el resumen; a la derecha, la norma (si la hay) como dato de tarjeta de control y `AgregarCotizacion` compacta con `opciones`. Mismos estados que T14.
Hecho cuando: `npm run check` pasa; sin imagen ni norma no quedan huecos ni columnas vacías.

**[x] T16. Filtro por clase de fuego** · `src/components/FiltroClases.astro` · depende de T05 · Impeccable: `harden.md`, `clarify.md`, `adapt.md`
Props: `clases: string[]` (las presentes, en orden A B C D K) y `total`. `<fieldset hidden data-filtro>` con `legend` "Filtrar por clase de fuego", radios "Todas" + cada clase (con `ClaseFuego` y la letra) con aspecto de chip (`:checked` en `marca` con texto blanco, `:focus-visible` con anillo), un `<p aria-live="polite">` "Mostrando N de M productos" y un aviso de vacío oculto, con enlace a WhatsApp (`obtenerSitio` + `enlaceWhatsApp`). Un solo `<script>` para todas las instancias (constitución §6): quita `hidden`, lee `?clase=` (ignora valores inválidos), filtra `[data-clases]` dentro del `[data-filtrable]` más cercano, oculta las `[data-seccion]` que se quedan sin tarjetas visibles y sincroniza la URL con `history.replaceState`.
Hecho cuando: `npm run check` pasa; sin JS el fieldset no se ve (`hidden` en el HTML de `dist`).

## Grupo C (páginas, después de B)

**[x] T17. Listados de productos** · `src/pages/productos.astro`, `src/pages/productos/[categoria]/index.astro` · depende de T03, T07, T14 y T16 · Impeccable: `layout.md`, `typeset.md`, `adapt.md`
`productos.astro`: `agruparPorCategoria` + `ordenar`, H1 "Productos", `FiltroClases` con las clases presentes, y una `<section data-seccion>` por categoría con productos (H2 enlazado a la categoría y una rejilla de 1/2/3 columnas). Todo dentro de `[data-filtrable]`. Categoría: `getStaticPaths` desde `categorias` (todas), `MigasDePan` (Inicio › Productos › categoría), H1, descripción si la hay, "N productos" en tabular-nums, `FiltroClases` solo si hay ≥ 2 clases, la rejilla y el estado vacío de spec §3. Title y description según spec §3 (la description de la categoría: `descripcion` o "<titulo>: N productos. Cotice sin compromiso por WhatsApp.").
Hecho cuando: el build genera `dist/productos/index.html` y las 4 categorías; en `/productos/certificados-ul/` el filtro muestra A, B, C y K.

**[x] T18. Ficha de producto** · `src/pages/productos/[categoria]/[producto].astro` · depende de T03, T05, T06, T07, T08 y T14 · Impeccable: `layout.md`, `typeset.md`, `craft.md`, `adapt.md`
`getStaticPaths`: `agruparPorCategoria` y `params` del plan (decisión 1); en `props`, el producto, la categoría y `relacionados` (misma categoría, 3). Rejilla de 12 columnas en lg: 7 para la foto (`loading="eager"`, `fetchpriority="high"`, con el alt real) o el estado tipográfico, más las miniaturas de la `galeria` como enlaces a la imagen; 5 para el sello y el origen, el H1 en display condensado, el resumen, `ClaseFuego` con `etiqueta`, `AgregarCotizacion` amplia y "Descargar ficha técnica (PDF)" si existe. Debajo: las tablas `.tabla-control` de `agruparEspecificaciones` (con `caption` si hay grupo), la `descripcion` con `marked` en `.prosa` y los relacionados con `TarjetaProducto`. En móvil, el orden es foto → H1 → resumen → formulario. JSON-LD `Product` de spec §3 y migas Inicio › Productos › categoría › `titulo_corto`. Cada bloque vacío se omite entero.
Hecho cuando: el build genera las 16 fichas; la de `pqs-abc` tiene 2 tablas con `caption` "2 kg" y "4 kg" más la de datos comunes, y la de `luces-de-emergencia` no tiene tablas, descripción ni `<img>`; el JSON-LD no contiene `offers` ni `price`.

**[x] T19. Servicios** · `src/pages/servicios.astro`, `src/pages/servicios/[servicio].astro` · depende de T03, T06, T07, T08 y T15 · Impeccable: `layout.md`, `typeset.md`, `clarify.md`
Listado: H1 "Servicios" y una `section` por grupo con servicios (en el orden del enum, H2 con el grupo y `TarjetaServicio` apiladas, ordenadas con `ordenar`). Ficha: `getStaticPaths` desde `servicios`, migas Inicio › Servicios › `titulo_corto`, H1, imagen si la hay, `descripcion` en `.prosa` (7 columnas) y un aside de 5 columnas, `sticky` en lg, con la norma (si la hay), `AgregarCotizacion` amplia con `opciones` y "¿Dudas? Escríbanos por WhatsApp" (`enlaceWhatsApp`). Relacionados con `relacionados(actual, todos, 3)` usando la clave `grupo`. JSON-LD `Service` de spec §3.
Hecho cuando: el build genera `dist/servicios/index.html` y las 3 fichas; el listado muestra Mantenimiento y Capacitaciones, y no Instalaciones.

## Grupo D

**[x] T20. Enlaces rotos = build roto** · `package.json` · depende de T13, T17, T18 y T19
`"build": "astro build && node scripts/verificar-enlaces.mjs"`.
Hecho cuando: `npm run build` pasa con la semilla, y con un `<a href="/no-existe/">` temporal en una página falla, listando la página y el enlace (después, quita el enlace).

**[x] T21. Verificación (revisor)** · sin archivos nuevos
Recorre los 10 criterios de spec §5: `npm run build`, `npm run check` y `npm test`; cuenta los `index.html` generados; prueba temporalmente `"categoria": "no-existe"` en un producto (el build falla con el mensaje del plan), `resumen` de 141 caracteres e `imagen` sin alt, y revierte; `grep` de `offers|price|precio|S/` en `dist/` y `src/` (no debe salir ningún precio; ojo con los falsos positivos de "presión"); revisa la semilla contra `catalogo.md` en 5 fichas al azar; mide 375 px sin scroll horizontal en `/productos/`, en una categoría, en `/productos/extintores/pqs-abc/`, en `/servicios/` y en una ficha de servicio; prueba el filtro con teclado, con `?clase=K` y sin JS; valida el JSON-LD de una ficha de producto y de una de servicio; deja anotada la prueba manual del CMS (crear, editar y borrar un producto en modo local) para el usuario.
Hecho cuando: el informe lista cada criterio como cumple o no cumple, con su evidencia.

## Pendientes

- Prueba manual de crear, editar y borrar en el CMS (local y online).
- Fotos de 11 productos y 3 servicios.
- Confirmar los datos contradictorios: cono 45/60 cm, barra 2.2/2.30 m, alcance y descarga del PQS-ABC.
- Fichas vacías (válvulas, mangueras, señales, cinta y 4 servicios): fuera hasta tener contenido.
- Texto de WhatsApp de las fichas de servicio, por confirmar.
