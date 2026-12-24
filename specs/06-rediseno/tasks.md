# Tareas, fase 6

Lee antes: `spec.md` y `plan.md` de esta carpeta, `referencias/sercom-diseno.md` (medidas) y la captura citada en cada tarea. Tokens: constitución §3. Toda tarea de UI: estados hover, focus-visible, active; objetivos de 44 px; sin emojis. Cada tarea termina con `npm run build` y `npm test` en verde (lo comprueba el revisor).

## Grupos de paralelismo
- **G0** (secuencial, base): T1 → T2 → T3 → T4
- **G1** (en paralelo, tras G0; no comparten archivos): T5, T6, T7, T9, T10, T11, T12, T13, T14
- **G2** (tras G1): T8 (necesita `navegacion.ts` de T6), T16 (necesita T2, T3, T9, T13, T14)
- **G3** (tras T16): T17
- **GI** (imágenes, agente con Canva, en paralelo a G1 tras T2): T18 → T19
- **GF** (final): T20

---

**[x] T1. Iconos nuevos (G0)**
Archivo: `src/components/Icono.astro`.
Añadir al objeto `iconos` los trazos de Lucide (mismo formato, stroke): `home`, `package`, `wrench`, `users`, `image`, `newspaper`, `chevron-left`, `chevron-right`, `pause`, `arrow-right`, `map-pin`, `clock`.
**Hecho cuando** los 12 nombres existen en `iconos` y el build pasa.

**[x] T2. Esquema de contenido y CMS (G0)**
Archivos: `src/content.config.ts`, `public/admin/config.yml`, `src/content/paginas/inicio.json`.
1. `productos`, `servicios`, `categorias`: añadir `imagen_referencia: z.boolean().optional()`. En `config.yml`, el campo `{ name: imagen_referencia, label: "Imagen de referencia (reemplazar por foto real)", widget: boolean, required: false }` justo debajo de `imagen_alt` en las tres colecciones.
2. `config.yml`: `en_menu` de productos y servicios con `default: true`. Hints de `imagen` en productos y servicios: "Cuadrada, 800×800 px". En categorías: "3:2, 1200×800 px".
3. `inicio`: **añadir** los campos del esquema de `plan.md` ("Esquema nuevo de inicio") sin borrar los viejos (se borran en T17). Listas con `z.array(...).default([])` para `clientes` y `marcas`; `diapositivas` con `.min(1).max(5)`. Refine: cada diapositiva con `imagen` exige `imagen_alt`; igual `nosotros_imagen`/`cierre_imagen`. Reflejarlo en `config.yml` (widget `list` con `fields`, hints con las medidas de `plan.md`).
4. `inicio.json`, contenido inicial (español de Perú, usted, sin cifras inventadas):
   - diapositivas: (1) titulo "Extintores para", titulo_acento "su seguridad", texto = el `heroe_texto` actual, botón "Ver extintores" → `/productos/extintores/`, botón2 "Cotizar" → `/cotizacion/`. (2) titulo "Recarga y", acento "mantenimiento", texto "Recarga anual y después de cada uso, según la NTP 350.043 y la NFPA 10.", botón "Programar recarga" → `/servicios/recarga-de-extintores/`, botón2 "Ver servicios" → `/servicios/`. (3) titulo "Capacitación en", acento "uso de extintores", texto "Capacitaciones en uso y manejo de extintores y en primeros auxilios para su personal.", botón "Ver capacitaciones" → `/servicios/uso-y-manejo-de-extintores/`, botón2 "Contacto" → `/contacto/`. Sin imágenes todavía (las pone T19).
   - servicios_titulo "Nuestros servicios", productos_titulo "Nuestros productos", clientes_titulo "Confían en nosotros" con `clientes: []`, marcas_titulo "Marcas que trabajamos" con `marcas: [{nombre:"Amerex"},{nombre:"Buckeye"},{nombre:"Badger"}]`, nosotros_titulo "Extintores Capelo Perú", nosotros_texto: 2 párrafos a partir de `nosotros.json` → `presentacion` (resumido), credenciales_titulo "Credenciales", blog_titulo "Blog", contacto_titulo "Contáctenos", contacto_subtitulo "Escríbanos y le respondemos por WhatsApp." Subtítulos cortos y propios (no los de Sercom).
**Hecho cuando** el build pasa con el `index.astro` actual sin cambios, el CMS local muestra los campos nuevos en Páginas → Inicio y la casilla de referencia en productos, servicios y categorías.

**[x] T3. Lógica de catálogo (G0)**
Archivos: `src/lib/catalogo.ts`, `src/lib/catalogo.test.ts`.
1. `export function productosPortada<P extends Entrada & { data: { destacado?: boolean } }>(productos: P[], n = 12): P[]`: destacados primero (por `ordenar`), luego el resto por `ordenar`, sin repetir, hasta `n`.
2. `megaMenuProductos`: `.slice(0, 8)` tras el filtro `en_menu` (comentario de una línea: el título de la columna enlaza a la categoría).
3. Tests: orden destacados-primero, tope `n`, sin duplicados; columna con 10 productos → 8 enlaces.
**Hecho cuando** `npm test` pasa con los casos nuevos.

**[x] T4. Imagen de tarjeta con reemplazo (G0) · Impeccable: `colorize.md`, `craft.md`**
Archivo nuevo: `src/components/ImagenTarjeta.astro`.
Props: `imagen?: string`, `titulo: string`, `proporcion: '1/1' | '3/2' | '4/3' | '16/9'`, `ajuste?: 'cover' | 'contain'` (por defecto cover), `clases?: ClaseFuegoId[]`, `icono?: keyof iconos` (nombre de Icono), `cargar?: 'lazy' | 'eager'`, `class?: string`.
- Con `imagen`: `<img alt="" loading decoding="async" width height>` (width/height según la proporción, base 800) con `object-cover` u `object-contain p-4 bg-superficie`, en un contenedor `relative overflow-hidden` con `style="aspect-ratio: …"`. `alt=""` porque la tarjeta ya lleva el título en texto.
- Sin `imagen`: el mismo contenedor, `aria-hidden="true"`, clase `sobre-marca bg-marca`, `titulo` en blanco `[font-stretch:75%] font-extrabold uppercase` (text-2xl, `line-clamp-3`) arriba a la izquierda y abajo los `ClaseFuego` (tamaño 36) o el `Icono` en `text-llama` (size-10). Sin degradado en el texto.
- Clase `group-hover:scale-[1.04]` en la imagen con `transition-transform duration-500`, solo dentro de `motion-safe:`.
**Hecho cuando** el componente compila y, usado de prueba con y sin `imagen`, ambas variantes miden lo mismo (misma `aspect-ratio`).

**[x] T5. Barra superior (G1) · Impeccable: `layout.md`, `colorize.md`**
Archivo: `src/components/BarraSuperior.astro`.
`hidden xl:block`, fondo `bg-marca` (`sobre-marca`), alto 36 px (`h-9`). Izquierda: correo (icono mail + texto) y teléfono (icono phone + texto), 14 px. Derecha: redes (iconos, 44 px de área como hoy). Quitar el horario. Captura: `sercom-inicio-completo-1366.png` (franja superior).
**Hecho cuando** a 1366 px se ve la franja azul con correo, teléfono y redes, y a 1279 px no existe visualmente.

**[x] T6. Header oscuro (G1) · Impeccable: `layout.md`, `colorize.md`**
Archivos: `src/components/Cabecera.astro`, `src/lib/navegacion.ts`.
1. `navegacion.ts`: `menuPrincipal` con campo `icono` (home, package, wrench, users, image, newspaper) y **sin** la entrada Contacto. Exportar `enlaceContacto = { texto: 'Contacto', href: '/contacto/' }`.
2. Header `sticky top-0 z-40 bg-noche sobre-marca`, alto `h-16 xl:h-[4.75rem]`; contenedor `relative` (ancla del panel del mega-menú, D8). Logo en su chip blanco (como hoy). `nav` visible desde `xl` (antes `lg`). Ítems: icono 16 px + texto 14 px peso 500, `px-3 h-10 rounded-md hover:bg-white/10`, actual con `bg-white/10` y subrayado `llama` de 2 px.
3. Derecha: botón **Contacto** (`bg-accion hover:bg-accion-hover`, icono users, `hidden xl:inline-flex`) y **un único** enlace de cotización: `bg-white text-noche` con icono cart + texto "Cotización" desde `xl` (`<span class="hidden xl:inline">`) y solo icono por debajo; conserva `[data-cotizacion-contador]` y el script tal cual (el globo pasa a `bg-accion text-white`). Hamburguesa `xl:hidden`.
Captura: `sercom-inicio-completo-1366.png` (header), `sercom-movil-inicio-375.png`.
**Hecho cuando** a 1366 px se ven logo, 6 ítems con icono, Contacto rojo y Cotización blanco; a 375 px logo, carrito con contador y hamburguesa; el contador sigue sumando al agregar un producto.

**[x] T7. Mega-menú oscuro (G1) · Impeccable: `layout.md`, `animate.md`**
Archivo: `src/components/MegaMenu.astro`.
- Botón: mismo estilo que los ítems de T6 (icono vía nueva prop `icono`, chevron que gira).
- Panel: `absolute left-1/2 top-full -translate-x-1/2 pt-2` respecto al contenedor del header (quitar `relative` del `li` si lo tuviera); caja `w-max max-w-[min(92vw,60rem)] rounded-xl border border-white/10 bg-noche p-6 shadow-lg text-white`. Columnas `grid` con `grid-template-columns: repeat(n, minmax(11rem, 1fr))`, gap 32 px. Título de columna: 12 px, 700, mayúsculas, `tracking-wider`, `text-llama` (enlace a la categoría si hay `href`). Enlaces: 14 px, `text-white/70 hover:text-white hover:bg-white/5`, `px-2 py-1.5 rounded-md`. Pie: "Ver todos …" 13 px `text-white/70` con icono arrow-right, separado por `border-t border-white/10`.
- Animación: keyframes de `opacity 0 + translateY(-8px)` a reposo en 300 ms `cubic-bezier(0.4,0,0.2,1)` dentro de `@media (prefers-reduced-motion: no-preference)`. Script sin cambios.
Captura: `sercom-megamenu-productos.png`, `sercom-megamenu-servicios.png`.
**Hecho cuando** a 1366 px el panel de Productos muestra 4 columnas con títulos naranja y no se sale de la ventana; hover, clic, Tab y Escape funcionan como antes. (Cabecera pasa `icono={item.icono}`: si T6 aún no lo pasa, el prop es opcional.)

**[x] T8. Menú móvil (G2) · Impeccable: `adapt.md`**
Archivo: `src/components/MenuMovil.astro`.
Panel `bg-noche` (antes `bg-marca`), filas de primer nivel con icono (de `menuPrincipal.icono`) 16 px, 50 px de alto; subenlaces `text-white/80` 15 px; títulos de grupo `text-llama`. Arriba, junto a cerrar, nada más; al final de la lista dos botones de ancho completo: Contacto (`bg-accion`) y Cotización (`bg-white text-noche`), antes del bloque de teléfonos. `matchMedia('(min-width: 80rem)')` (antes 64rem). Captura: `sercom-movil-menu-abierto-375.png`.
**Hecho cuando** a 375 px el menú abre, los acordeones de Productos y Servicios se expanden con `aria-expanded`, Tab queda atrapado, Escape cierra, y a 1280 px el menú se cierra solo.

**[x] T9. Tarjeta de portada (G1) · Impeccable: `layout.md`, `typeset.md`**
Archivo nuevo: `src/components/TarjetaPortada.astro`.
Props: `href`, `titulo`, `etiqueta?`, `texto?`, `imagen?`, `proporcion` (como T4), `clases?`, `icono?`, `nivel?: 'h2' | 'h3'` (por defecto h3).
`<a class="group relative block overflow-hidden rounded-xl border border-linea shadow-suave transition-shadow duration-500 hover:shadow-lg">` con `ImagenTarjeta` de fondo y encima un velo `bg-gradient-to-t from-noche/95 via-noche/50 to-transparent` (solo si hay `imagen`) y el texto abajo, `p-5`, blanco: etiqueta 12 px 700 mayúsculas; título 20 px (24 px si `proporcion` es 4/3 o 16/9) `font-bold leading-tight`; texto 14 px `text-white/85 line-clamp-2`. Sin imagen, el texto va sobre el fondo `marca` de la tarjeta gráfica (sin velo) y la tarjeta gráfica no repite el título (pasar prop para ocultarlo o usar solo pictogramas). Foco: `focus-visible:outline-marca outline-offset-2`.
Capturas: `sercom-inicio-completo-1366.png` (servicios y productos).
**Hecho cuando** con y sin imagen el texto blanco tiene contraste ≥ 4.5:1 sobre lo que tiene detrás y toda la tarjeta es un único enlace.

**[x] T10. Tarjeta de producto de listado (G1) · Impeccable: `layout.md`, `colorize.md`**
Archivos: `src/components/TarjetaProducto.astro`, `src/pages/productos.astro`, `src/pages/productos/[categoria]/index.astro`.
Anatomía 6c de Sercom: `article` blanco, `rounded-xl border border-linea shadow-suave hover:shadow-lg`. Arriba `ImagenTarjeta` 1:1 `ajuste="contain"` (o tarjeta gráfica con clases), con sellos: "UL" arriba a la izquierda (como hoy) y fila de `ClaseFuego` (26 px) abajo sobre la imagen. Cuerpo: título 16 px 600 `line-clamp-2` enlazado a la ficha, origen en `tinta-suave` 14 px, resumen `line-clamp-2`, y `AgregarCotizacion` compacta a ancho completo al pie. Quitar la variante `destacado` (col-span-2); conservar `data-clases` (lo usa el filtro). En las dos páginas, la rejilla pasa a `sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`.
Captura: `sercom-productos-extintores-listado.png`.
**Hecho cuando** `/productos/` y `/productos/certificados-ul/` muestran rejillas uniformes donde todos los productos tienen imagen o tarjeta gráfica de la misma altura y el filtro por clase sigue funcionando.

**[x] T11. Tarjeta de servicio de listado (G1) · Impeccable: `layout.md`**
Archivo: `src/components/TarjetaServicio.astro`.
Columna vertical: `ImagenTarjeta` 4:3 cover (icono wrench si falta), cuerpo con etiqueta del `grupo` (12 px 700 mayúsculas `text-marca`), título enlazado, resumen, `Norma` si existe y `AgregarCotizacion` compacta al pie. `rounded-xl border border-linea shadow-suave hover:shadow-lg`. Comprobar el contenedor en `src/pages/servicios.astro` y `src/pages/servicios/[servicio].astro`: si no es rejilla, pasarlo a `grid sm:grid-cols-2 lg:grid-cols-3 gap-6` (la tarea toca como mucho esos 3 archivos).
**Hecho cuando** `/servicios/` muestra los 3 servicios como tarjetas visuales iguales con botón de cotizar.

**[x] T12. Footer (G1) · Impeccable: `layout.md`, `typeset.md`**
Archivo: `src/components/PiePagina.astro`.
`bg-noche sobre-marca text-white/70`, `pt-16 pb-24`. Rejilla `lg:grid-cols-5` (2 en `sm`), gap 48 px:
1. Marca: logo en chip blanco, `lema`, una frase con `fundacion` ("Desde 2007 en Independencia, Lima"), redes en círculos de 44 px `bg-white/10 hover:bg-white/20` (facebook, instagram, tiktok, youtube, whatsapp) con `aria-label`.
2. Productos: categorías (`getCollection('categorias')` + `ordenar`) → `/productos/<id>/`, y "Ver todos".
3. Servicios: `ordenar(servicios)` → `/servicios/<id>/`.
4. Empresa: Nosotros, Galería, Blog, Contacto, Cotización.
5. Contacto: teléfonos (icono phone `text-llama`), correos, dirección principal (enlace a Maps) y horario.
Títulos de columna: h2 18 px 700 blanco. Enlaces 14 px, `hover:text-white`, filas de 44 px en móvil.
Barra inferior (`border-t border-white/10 mt-12 pt-6`): izquierda "© {año} {razon_social}" + "Todos los derechos reservados." (12 px); derecha "Credenciales:" y `credenciales.join(' · ')` en 12 px.
Captura: parte inferior de `sercom-inicio-completo-1366.png`.
**Hecho cuando** a 1366 px hay 5 columnas y a 375 px se apilan sin desbordar; todas las categorías y servicios del contenido aparecen.

**[x] T13. Héroe slider (G1) · Impeccable: `animate.md`, `typeset.md`, `layout.md`**
Archivo nuevo: `src/components/HeroeSlider.astro`. Prop: `diapositivas` (el array del schema).
- `section aria-roledescription="carrusel" aria-label="Destacados"` `relative bg-noche text-white sobre-marca`, alto `h-[560px] lg:h-[600px]`.
- Cada diapositiva: `div role="group" aria-roledescription="diapositiva" aria-label="i de n"`; las no activas con `hidden`. Fondo: `<img>` cover (la primera `loading="eager" fetchpriority="high"`, el resto lazy) con velo `bg-gradient-to-r from-noche via-noche/80 to-noche/20`; sin imagen, `bg-marca`. Texto a la izquierda en el contenedor `max-w-7xl`: título `text-display [font-stretch:75%] font-extrabold uppercase leading-[0.94]`, con `titulo_acento` en línea aparte y `text-llama`; la diapositiva 1 usa `h1`, las demás `h2`. Texto 18 px `text-white/90 max-w-xl`. Botones: primario `bg-accion` con icono arrow-right; secundario `border border-white/40 bg-white/5 hover:bg-white/15`.
- Controles (todos `button type="button"`, 44 px): flechas circulares a los lados (`aria-label="Diapositiva anterior/siguiente"`), puntos abajo (`aria-label="Ir a la diapositiva i"`, `aria-current="true"` en la activa) y pausa/reproducir (`aria-label` alterna). Con una sola diapositiva no se pintan controles.
- Script (una instancia, `querySelectorAll('[data-heroe]')`): avance cada 7000 ms solo si `!matchMedia('(prefers-reduced-motion: reduce)').matches`; con reducido arranca en pausa. Pausa con `pointerenter` y `focusin`, reanuda al salir si el usuario no pulsó pausa. Flechas del teclado ← → cuando el foco está en los controles. Región `aria-live="off"` mientras avanza solo y `"polite"` en pausa. Transición: fundido 400 ms solo con `motion-safe`.
Captura: héroe de `sercom-inicio-completo-1366.png` y `sercom-movil-inicio-375.png`.
**Hecho cuando** el carrusel funciona solo con teclado, la pausa detiene el avance, con `prefers-reduced-motion: reduce` (DevTools) no avanza nunca solo, y hay un único `h1` en la página.

**[x] T14. Formulario de contacto reutilizable (G1)**
Archivos: `src/components/FormularioContacto.astro` (nuevo), `src/pages/contacto.astro`.
Mover sin cambios de comportamiento el `<noscript>`, el `<form id="contacto-form">`, el `<script type="application/json" id="contacto-datos">` y el `<script>` que importa `../scripts/contacto.ts` al componente (calcula `urlWeb` con la URL de `/contacto/`, `wa`, categorías y servicios dentro). `contacto.astro` lo usa en su columna derecha. Comentario de una línea: los ids son fijos porque solo hay un formulario por página. Estilo de caja: `rounded-xl border border-linea bg-superficie p-6 shadow-suave`.
**Hecho cuando** `/contacto/` se ve y funciona igual que antes (abre WhatsApp con el mensaje) y el componente se puede usar en otra página.

**[x] T16. Página de inicio (G2) · Impeccable: `mode-persuade.md`, `layout.md`, `typeset.md`**
Archivo: `src/pages/index.astro` (reescritura).
Patrón de cabecera de sección (constante de clases en el frontmatter): `h2` centrado `text-[2.25rem] font-bold text-noche leading-tight` + subtítulo opcional 18 px `text-tinta-suave` centrado, `mt-3`. Secciones `py-16`, contenedor `max-w-7xl px-4 sm:px-6 lg:px-8`; fondos alternos `bg-superficie border-y border-linea` / `bg-papel`. Orden:
1. `HeroeSlider` con `inicio.diapositivas`.
2. Banda de categorías: rejilla `grid-cols-2 lg:grid-cols-4` a sangre (sin gap o gap 2 px), `TarjetaPortada` 3:2 con `titulo` de la categoría, sin título de sección (como Sercom) pero con `aria-label="Categorías de productos"`; solo categorías con productos.
3. Servicios: `TarjetaPortada` 1:1, etiqueta = `grupo`, texto = `resumen`, rejilla `sm:grid-cols-2 lg:grid-cols-3` gap 24 px; enlace "Ver todos los servicios" centrado en `text-accion`.
4. Clientes: solo si `inicio.clientes.length`; franja `bg-papel`, nombres (o `logo` con `alt=nombre`, alto 48 px, gris) en `flex flex-wrap justify-center gap-x-12`.
5. Productos: fila de chips de clase de fuego (A, B, C, K → `/productos/?clase=X`, con `ClaseFuego` 28 px y texto "Clase X") centrada bajo el subtítulo; `productosPortada(productos)` en `TarjetaPortada` 1:1 (etiqueta = título de la categoría, título = `titulo_corto ?? titulo`, texto = resumen, `clases`), rejilla `sm:grid-cols-2 lg:grid-cols-3` gap 32 px; "Ver todos los productos".
6. Marcas: igual que clientes con `inicio.marcas` (solo texto si no hay logo; 20 px 700 `text-tinta-suave`).
7. Nosotros: 2 columnas, imagen (`ImagenTarjeta` 4:3, icono `users`) e `h3`/texto markdown (`marked`), y 3 datos en fila: `{añoActual - fundacion}` "años desde {fundacion}", `{nº productos}` "productos en catálogo", `{nº servicios}` "servicios". Número 40 px `[font-stretch:75%] font-extrabold text-marca`; etiqueta 14 px. Enlace "Conozca la empresa" → `/nosotros/`.
8. Credenciales: `bg-papel`, lista de `sitio.credenciales` en `sm:grid-cols-2 lg:grid-cols-3`, cada una con un check SVG `text-marca` y texto 16 px. Sin logos.
9. Blog: si hay posts, 3 `TarjetaPortada` 16:9 (etiqueta = fecha con `fechaLarga`, icono newspaper); "Ver el blog".
10. Contacto: 2 columnas `lg:grid-cols-12`: izquierda (5) "Contacto directo" con teléfono + horario, correo, dirección (Maps), redes en círculos, y botón verde de WhatsApp `bg-whatsapp text-[#062E14] font-semibold` ancho completo; derecha (7) `FormularioContacto`.
11. Cierre: `relative overflow-hidden py-20 text-center text-white sobre-marca`, fondo `cierre_imagen` con velo `bg-noche/80` o `bg-marca` sin imagen; `cierre_titulo` (display), `cierre_texto`, botón rojo "Cotizar por WhatsApp".
Mantener el JSON-LD `localBusiness`. Ningún texto de Sercom.
**Hecho cuando** `/` muestra las secciones en ese orden, las que dependen de listas vacías no se renderizan, no hay `h1` duplicado y el build (con verificador de enlaces) pasa.

**[x] T17. Limpieza del esquema de inicio (G3)**
Archivos: `src/content.config.ts`, `public/admin/config.yml`, `src/content/paginas/inicio.json`.
Antes, `Grep` de `heroe_|recarga_|cotizar_texto|inicio.imagen` en `src/`: solo debe aparecer en estos tres archivos. Borrar `heroe_titulo`, `heroe_apoyo`, `heroe_texto`, `recarga_titulo`, `recarga_texto`, `imagen`, `imagen_alt`, `cotizar_texto` del schema, del CMS y del JSON.
**Hecho cuando** el grep no encuentra esos campos y el build pasa.

### T18 · Generar imágenes de referencia con Canva (GI, agente de imágenes, sin código)
Destino: `public/images/uploads/ref/`. JPG, sin texto, sin logos ni marcas visibles, personas con EPP genérico, estética de fotografía industrial realista, luz natural. Tamaños de `plan.md`; si Canva no llega al mínimo (héroe 1280 px, tarjetas 600 px), **no guardar** ese archivo y anotarlo. Borrar `public/images/uploads/_prueba-canva.png`.

| Archivo | Slot | Prompt |
|---|---|---|
| `heroe-1-extintores.jpg` | Diapositiva 1, 16:9 | Fila de extintores rojos de distintos tamaños en un almacén ordenado, fondo oscuro desenfocado a la izquierda, extintores a la derecha, luz lateral cálida |
| `heroe-2-recarga.jpg` | Diapositiva 2, 16:9 | Técnico con guantes y lentes recargando un extintor rojo en un taller, manómetro visible, sujeto a la derecha, fondo oscuro a la izquierda |
| `heroe-3-capacitacion.jpg` | Diapositiva 3, 16:9 | Trabajadores con chaleco reflectivo practicando con un extintor frente a una bandeja de fuego controlado al aire libre, instructor a la derecha |
| `categoria-extintores.jpg` | Categoría, 3:2 | Extintores portátiles rojos de polvo químico alineados sobre piso de concreto, fondo neutro |
| `categoria-certificados-ul.jpg` | Categoría, 3:2 | Extintores de acero inoxidable y rojos de calidad americana en un estante metálico, iluminación de estudio |
| `categoria-accesorios.jpg` | Categoría, 3:2 | Gabinete metálico rojo para extintor y pedestal metálico en un pasillo de oficina |
| `categoria-senalizacion-y-emergencia.jpg` | Categoría, 3:2 | Luz de emergencia encendida sobre una puerta de salida y conos de seguridad naranja en un pasillo |
| `servicio-recarga-de-extintores.jpg` | Servicio, 1:1 | Primer plano de manos con guantes conectando una manguera de recarga a un extintor en un taller |
| `servicio-uso-y-manejo-de-extintores.jpg` | Servicio, 1:1 | Persona con casco descargando un extintor sobre un fuego controlado, vista lateral |
| `servicio-primeros-auxilios.jpg` | Servicio, 1:1 | Capacitación de primeros auxilios: instructora mostrando un vendaje a un grupo de trabajadores en una sala |
| `producto-automatico-pqs-abc.jpg` | Producto, 1:1 | Extintor automático esférico rojo colgado del techo de un almacén |
| `producto-rodante.jpg` | Producto, 1:1 | Extintor rodante rojo grande con ruedas y manguera larga en un patio industrial |
| `producto-co2-bc-ul.jpg` | Producto, 1:1 | Extintor de CO2 rojo con bocina negra junto a un tablero eléctrico |
| `producto-pqs-abc-ul.jpg` | Producto, 1:1 | Extintor portátil rojo de polvo químico sobre fondo blanco, vista de tres cuartos |
| `producto-agua-presurizada.jpg` | Producto, 1:1 | Extintor de acero inoxidable de agua presurizada con manómetro, fondo claro |
| `producto-agua-pulverizada.jpg` | Producto, 1:1 | Extintor de agua pulverizada con boquilla de neblina en una sala de servidores |
| `producto-espuma-quimica.jpg` | Producto, 1:1 | Extintor de espuma con boquilla aireadora junto a bidones de combustible en un taller |
| `producto-halotron.jpg` | Producto, 1:1 | Extintor de agente limpio en un laboratorio con computadoras |
| `producto-acetato-de-potasio-k.jpg` | Producto, 1:1 | Extintor plateado de clase K en una cocina industrial de acero inoxidable |
| `producto-rodante-ul.jpg` | Producto, 1:1 | Extintor rodante rojo de gran capacidad en una planta industrial techada |
| `producto-luces-de-emergencia.jpg` | Producto, 1:1 | Luz de emergencia de dos faros encendida en una pared, pasillo en penumbra |
| `nosotros-taller.jpg` | Nosotros, 4:3 | Taller de mantenimiento de extintores ordenado, extintores en estantes y mesa de trabajo, sin personas |
| `cierre-fondo.jpg` | Cierre, 21:9 | Pasillo de una empresa con extintor rojo en la pared, muy desenfocado y oscuro |
| `blog-clases-de-fuego.jpg` (opcional) | Post, 16:9 | Cuatro tipos de materiales combustibles: madera, bidón de líquido, cable eléctrico y aceite de cocina |
| `blog-recarga.jpg` (opcional) | Post, 16:9 | Calendario y extintor con etiqueta de servicio sobre una mesa |
| `blog-metodo-pass.jpg` (opcional) | Post, 16:9 | Manos sujetando la manguera de un extintor apuntando a la base de un fuego |

**Hecho cuando** cada archivo guardado existe con el tamaño mínimo y la lista de los que fallaron queda en el informe del agente.

### T19 · Asignar las imágenes en el contenido (GI, tras T18; solo datos)
Archivos: los JSON de `src/content/{productos,servicios,categorias,blog}/` correspondientes y `src/content/paginas/inicio.json` (excepción a la regla de 1–3 archivos: son ediciones de datos, sin código).
Por cada imagen guardada: `imagen: "/images/uploads/ref/<archivo>"`, `imagen_alt` descriptivo en español (lo que se ve, sin "imagen de") e `imagen_referencia: true`. En `inicio.json`: las 3 diapositivas, `nosotros_imagen(_alt|_referencia)` y `cierre_imagen(_alt)`. No tocar los 5 productos que ya tienen foto real.
**Hecho cuando** el build pasa y `Grep "imagen_referencia": true` lista exactamente los archivos con imagen de Canva.

### T20 · Verificación con navegador (GF, revisor)
Con `npm run build && npm run preview`, a **1366×800** y **375×812**, comparar con `referencias/capturas/sercom-inicio-completo-1366.png`, `sercom-megamenu-productos.png`, `sercom-megamenu-servicios.png`, `sercom-movil-inicio-375.png` y `sercom-movil-menu-abierto-375.png`:
- Mismo orden de secciones y layout equivalente (topbar, header, slider, banda, rejillas 3 columnas, contacto 2 columnas, footer 5 columnas). Diferencias esperadas: colores de Capelo, sin unidades de negocio, sin Intranet, clientes oculto si está vacío.
- Mega-menús: hover, clic, Tab, Escape; panel dentro de la ventana a 1280 y 1366 px.
- Móvil: hamburguesa, acordeón, foco atrapado, sin scroll horizontal a 375 px.
- Slider: teclado, pausa, `prefers-reduced-motion: reduce` emulado → sin avance.
- Todas las tarjetas con imagen o tarjeta gráfica, rejillas sin huecos de alto distinto.
- Lighthouse móvil en `/`: accesibilidad 100, rendimiento ≥ 90; un único `h1`.
- `/contacto/`, `/productos/`, `/servicios/` siguen funcionando (formulario abre WhatsApp, filtro por clase, agregar a cotización suma en el contador).
Guardar capturas propias en `referencias/capturas/capelo-f6-*.png`.
**Hecho cuando** todos los puntos pasan o cada fallo queda descrito con archivo y causa en el informe.
