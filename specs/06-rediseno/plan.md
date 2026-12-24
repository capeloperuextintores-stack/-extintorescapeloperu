# Plan, fase 6

Referencias de Impeccable: `reference/new-work.md`, `shape.md`, `mode-persuade.md`; por tarea, la que indica `tasks.md`. Sin dependencias nuevas.

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Mapa de color Sercom → Capelo: topbar roja → `marca` #0004A8; header y footer #091413 → `noche` #0B0C3A; botones y CTAs rojos → `accion` #E61B22; títulos de grupo de color del mega-menú → `llama` #F6980C; enlaces grises sobre oscuro → `text-white/70` (≈ 8:1 sobre `noche`). | "Conserve los colores" = los de Capelo, con la misma distribución que Sercom. |
| D2 | Palabra destacada del héroe en `llama`, no en rojo. | `accion` sobre `noche` da 4.0:1 y sobre foto no está garantizado; `llama` da > 8:1. |
| D3 | Archivo se queda. Display: `[font-stretch:75%] font-extrabold uppercase`, sin cursiva. H2 de sección centrado + subtítulo 18 px `tinta-suave`, como Sercom. | Designer es de pago; Archivo condensado ya es la voz del logo; no hace falta otra fuente. |
| D4 | Header: ítems con icono; **Contacto** (rojo) y **Cotización** (blanco, carrito + contador) a la derecha. El enlace "Contacto" sale de la lista del menú (pasa a botón). Es **un solo** enlace de cotización: muestra el texto desde 1280 px y solo el icono por debajo, así el script del contador no cambia. | Pedido del usuario: Contacto rojo y carrito en el lugar de la Intranet. Un único `[data-cotizacion-contador]`. |
| D5 | Sin mega-menú "Unidades de negocio". Su equivalente visual es la **banda de categorías** del inicio (sección 2 de Sercom, las 4 divisiones). | Capelo no tiene unidades; repetir las categorías en otro menú duplicaría el de Productos. |
| D6 | Navegación de escritorio desde **1280 px** (`xl`); hamburguesa por debajo (antes 1024). | 6 ítems con icono + 2 botones + logo no caben a 1024 px. |
| D7 | Topbar oculta por debajo de 1280 px y no fija (se va con el scroll); header `sticky top-0`. | Igual que Sercom en móvil; evita compensar alturas fijas. El móvil ya tiene WhatsApp flotante y contacto en el menú. |
| D8 | Panel del mega-menú centrado **en el header** (no bajo el ítem), `w-max`, máx. `min(92vw,60rem)`, fondo `noche`, borde `white/10`, sin imágenes. | Centrado bajo "Productos" se saldría por la izquierda a 1280 px. Sercom tampoco usa imágenes en estos paneles. |
| D9 | Máximo 8 productos por columna del mega-menú (el título de la columna enlaza a la categoría). | Cuando el usuario añada muchos productos, el panel no crece sin fin. |
| D10 | En el CMS, "Mostrar en el menú" (`en_menu`) pasa a `default: true` en productos y servicios. | Hoy un producto nuevo no sale en el mega-menú si el editor no marca la casilla. |
| D11 | Dos familias de tarjeta: **TarjetaPortada** (inicio; imagen a sangre, degradado `noche`, etiqueta + título + texto en blanco, toda la tarjeta es enlace) y las de **listado** (`TarjetaProducto`, `TarjetaServicio`: imagen arriba, cuerpo blanco, botón de cotizar). | Así es en Sercom (6b frente a 6c) y el listado necesita el botón de cotizar. |
| D12 | Imagen siempre visible: `ImagenTarjeta.astro` pinta la foto o, si falta, una tarjeta gráfica CSS (fondo `marca`, título condensado blanco, pictogramas de clase de fuego o un icono) con la misma `aspect-ratio`. El schema sigue con `imagen` opcional. | Un producto nuevo sin foto no rompe ni el build ni la rejilla. |
| D13 | Campo `imagen_referencia: boolean` opcional en productos, servicios, categorías, diapositivas y nosotros. No se muestra en la web; en el CMS se lee "Imagen de referencia (reemplazar por foto real)". | El cliente sabe qué fotos cambiar. |
| D14 | Una sola imagen por producto y por servicio, **1:1, 800×800**, usada en portada (cover) y en listado (producto: contain sobre blanco; servicio: cover 4:3). | Una imagen por ficha es lo que el cliente puede mantener. |
| D15 | Clientes (marquee) y marcas: listas editables `clientes` y `marcas` en `inicio.json` (`nombre` obligatorio, `logo` opcional). Si una lista está vacía, su sección **no se renderiza**. `clientes` empieza vacía. `marcas` empieza con Amerex, Buckeye y Badger **solo como texto** (aparecen en el catálogo de Capelo; pendiente de confirmar, ver preguntas). Sin animación de marquee: franja estática centrada. | Verdad: nada inventado. Marquee = movimiento sin función; con 3 nombres no hace falta. |
| D16 | Nosotros: texto desde `inicio.json` + 3 datos **calculados en build**: años desde `sitio.fundacion`, nº de productos y nº de servicios publicados. | Sercom usa "25+ / 200+ / 100%"; esas cifras serían inventadas en Capelo. Las calculadas son verdad y se actualizan solas. |
| D17 | Certificaciones → **Credenciales**: `sitio.credenciales` en texto (lista), fondo `papel`. Sin logos. | Sin logos de certificadoras disponibles. |
| D18 | Contacto del inicio: izquierda, datos directos (teléfono con horario, correo, dirección, redes) y botón verde **WhatsApp** (`#25D366`, texto `#062E14`); derecha, el formulario actual extraído a `FormularioContacto.astro` (el mismo de `/contacto/`, que abre WhatsApp). | Sercom tiene botón verde; amplía la excepción del token `whatsapp` solo para este botón. No se piden Email/RUC/Asunto: el formulario actual ya funciona y no hay backend. |
| D19 | "Trabaja con nosotros" → **franja de cierre** (los `cierre_titulo/texto` existentes + botón WhatsApp rojo), con imagen de fondo opcional y velo `noche`. | Sin datos reales de empleo; la franja final sí convierte. |
| D20 | Blog: 3 últimos posts en tarjetas de portada 16:9, entre credenciales y contacto. Se quitan del inicio: el selector de clases de fuego del héroe (pasa a fila de chips encima de la rejilla de productos), la sección de recarga (la cubren la diapositiva 2 y la tarjeta del servicio), "cómo se cotiza", galería y "dónde estamos" (va en contacto). | Orden y anatomía de Sercom; sin perder la entrada por clase de fuego. |
| D21 | Footer, columna de productos = **categorías** (no los productos uno a uno). | Con 16+ productos la columna sería ilegible; las categorías nuevas salen solas. |
| D22 | Imágenes pequeñas: héroe solo con imagen ≥ 1280 px de ancho; tarjetas ≥ 600 px. Si Canva solo da imágenes menores, **no se asignan** y se ve la tarjeta gráfica (D12) o el fondo `marca` en el héroe. | Una foto de 200 px estirada a 1366 se ve peor que un fondo de color. |
| D23 | Hover de tarjetas: sombra `shadow-suave` → `shadow-lg` y zoom de imagen 1.04 en 500 ms, el zoom solo con `prefers-reduced-motion: no-preference`. | Equivalente al `shadow-md → xl` de Sercom sin tokens nuevos. |

## Proporciones y tamaños de imagen

| Slot | Proporción | Tamaño de archivo | Tamaño mostrado | Reemplazo si falta |
|---|---|---|---|---|
| Diapositiva del héroe | 16:9 | 1920×1080 (mín. 1280×720) | 100 % × 600 px (escritorio), 100 % × 560 px (móvil), cover, foco a la derecha | fondo `marca` |
| Categoría (banda) | 3:2 | 1200×800 | ~300×200 | tarjeta gráfica |
| Producto | 1:1 | 800×800 | portada 1:1 cover; listado 1:1 contain | tarjeta gráfica con clases de fuego |
| Servicio | 1:1 | 800×800 | portada 1:1; listado 4:3 cover | tarjeta gráfica con icono llave |
| Nosotros | 4:3 | 1200×900 | ~600×450 | tarjeta gráfica |
| Fondo del cierre | 21:9 | 1920×820 | 100 % × ~400 px | fondo `marca` |
| Post del blog | 16:9 | 1200×675 | ~384×216 | tarjeta gráfica |

Ruta de las imágenes de referencia: `public/images/uploads/ref/<archivo>.jpg` (JPG calidad ~80). Las 5 fotos reales existentes de productos se conservan.

## Esquema nuevo de `inicio` (content.config.ts)
```
seo_titulo?, seo_descripcion?
diapositivas: [{ titulo, titulo_acento?, texto?, imagen?, imagen_alt?, imagen_referencia?,
                 boton_texto, boton_enlace, boton2_texto?, boton2_enlace? }]  min 1, max 5
servicios_titulo, servicios_subtitulo?
clientes_titulo, clientes_subtitulo?, clientes: [{ nombre, logo? }] default []
productos_titulo, productos_subtitulo?
marcas_titulo, marcas_subtitulo?, marcas: [{ nombre, logo? }] default []
nosotros_titulo, nosotros_texto (markdown), nosotros_imagen?, nosotros_imagen_alt?, nosotros_imagen_referencia?
credenciales_titulo, credenciales_subtitulo?
blog_titulo, blog_subtitulo?
contacto_titulo, contacto_subtitulo?
cierre_titulo, cierre_texto?, cierre_imagen?, cierre_imagen_alt?
```
Regla: si hay `imagen`/`nosotros_imagen`/`cierre_imagen`, su `_alt` es obligatorio (refine). Los campos viejos (`heroe_*`, `recarga_*`, `imagen`, `imagen_alt`, `cotizar_texto`) conviven hasta T16 y se borran en T17.

## Archivos

| Archivo | Cambio | Tarea |
|---|---|---|
| `src/components/Icono.astro` | +iconos Lucide: home, package, wrench, users, image, newspaper, chevron-left, chevron-right, pause, arrow-right, map-pin, clock | T1 |
| `src/content.config.ts`, `public/admin/config.yml`, `src/content/paginas/inicio.json` | esquema de inicio, `imagen_referencia`, `en_menu` por defecto | T2, T17 |
| `src/lib/catalogo.ts`, `src/lib/catalogo.test.ts` | `productosPortada()`, tope de 8 en el mega-menú | T3 |
| `src/components/ImagenTarjeta.astro` (nuevo) | foto o tarjeta gráfica | T4 |
| `src/components/BarraSuperior.astro` | topbar | T5 |
| `src/components/Cabecera.astro`, `src/lib/navegacion.ts` | header oscuro | T6 |
| `src/components/MegaMenu.astro` | panel oscuro centrado | T7 |
| `src/components/MenuMovil.astro` | panel `noche`, 80rem | T8 |
| `src/components/TarjetaPortada.astro` (nuevo) | tarjeta de inicio | T9 |
| `TarjetaProducto.astro`, `pages/productos.astro`, `pages/productos/[categoria]/index.astro` | tarjeta de listado | T10 |
| `src/components/TarjetaServicio.astro` | tarjeta de listado | T11 |
| `src/components/PiePagina.astro` | footer 5 columnas | T12 |
| `src/components/HeroeSlider.astro` (nuevo) | slider | T13 |
| `src/components/FormularioContacto.astro` (nuevo), `src/pages/contacto.astro` | extraer el formulario | T14 |
| `src/pages/index.astro` | inicio nuevo | T16 |

## Productos y servicios futuros (confirmado en el código)
- Página: `pages/productos/[categoria]/[producto].astro` y `pages/servicios/[servicio].astro` usan `getStaticPaths` sobre las colecciones → automático.
- Tarjeta en listados: `productos.astro` y `[categoria]/index.astro` recorren la colección → automático.
- Mega-menú y menú móvil: `megaMenuProductos`/`megaMenuServicios` filtran por `en_menu` → automático tras D10.
- Footer: categorías y servicios desde las colecciones → automático (T12).
- Inicio: `productosPortada()` (destacados primero, luego por `orden`, hasta 12) → automático.
- Un grupo de servicio nuevo (hoy `Mantenimiento | Capacitaciones | Instalaciones`) sí exige tocar el enum y `GRUPOS_SERVICIO`: se avisa al usuario.
