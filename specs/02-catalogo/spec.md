# Fase 2: Catálogo de productos y servicios

Manda `specs/00-constitucion.md`. Amplía `specs/00-fundacion/spec.md` §1, §2 y §4. Los cambios respecto a §4 se marcan con **[cambio]**.

## 1. Qué y por qué
El visitante (jefe de mantenimiento, administrador de tienda o dueño de casa, comparando proveedores en el móvil) tiene que encontrar el extintor o servicio, entender para qué fuego sirve y pedir cotización sin ver precios. Cada producto y servicio es una tarjeta, como en una tienda, con el botón **"Agregar a cotización"**. Cada uno tiene su ficha. El cliente agrega, edita y borra categorías, productos y servicios desde Sveltia CMS.

**Fuera de alcance:** el carrito y el estado (fase 3), el Inicio (fase 4), el sitemap y Open Graph (fase 5), y la búsqueda de texto.

## 2. Modelo de contenido
Un archivo JSON por entrada. El nombre del archivo es el `id` y el slug de la URL. Ningún JSON lleva claves `id` ni `slug`. No hay campo de precio. Obligatorio = `*`, el resto es opcional. **Regla de huecos:** un campo vacío (ausente, `""`, `null` o `[]`) no pinta nada en la UI: ni etiqueta ni "N/D".

**categorias** (`src/content/categorias/`)
`titulo`* string · `descripcion` text · `imagen` image · `imagen_alt` string (obligatorio si hay `imagen`) [cambio] · `orden`* number

**productos** (`src/content/productos/`)
| Campo | Tipo | Nota |
|---|---|---|
| `titulo`* | string | Nombre completo (H1 y SEO). |
| `titulo_corto` | string | **[cambio]** Etiqueta del mega-menú, de las migas y del estado sin foto. Si falta, se usa `titulo`. |
| `categoria`* | relation → categorias | Guarda el id de la categoría. Una categoría inexistente hace fallar el build. |
| `resumen`* | text ≤ 140 | Tarjeta y meta descripción. |
| `imagen` | image | **[cambio]** Ahora es opcional (11 fichas no tienen foto verificada). Sin foto, la tarjeta muestra un estado tipográfico. |
| `imagen_alt` | string | **[cambio]** Obligatorio si hay `imagen` (lo valida el schema). |
| `galeria` | list {`imagen`*, `alt`*} | Fotos extra bajo la principal. |
| `clases_fuego` | select múltiple [A, B, C, D, K] | |
| `agente` | select [PQS, CO2, Agua, Agua pulverizada, Espuma, Halotron, Acetato de potasio, No aplica] | |
| `tipo` | select [Portátil, Rodante, Automático, Accesorio, Señalización] | |
| `certificacion` | select [Sin certificación, UL] | |
| `origen` | select [Asiático, Americano, Nacional, No aplica] | |
| `capacidades` | list de string | Capacidades o modelos ("2 kg", "Pedestal de piso con aro"). Se eligen al cotizar. |
| `especificaciones` | list {`grupo`, `nombre`*, `valor`*} | **[cambio]** Tabla clave/valor. Las filas con el mismo `grupo` ("2 kg", "Modelo 1") forman una tabla con ese título; las que no tienen grupo van primero. |
| `descripcion` | markdown | Usos, mantenimiento, precauciones y marcas. |
| `ficha_tecnica` | file (PDF) | |
| `en_menu` | boolean | Sale en el mega-menú. |
| `destacado` | boolean | Tarjeta ancha en los listados (y en el Inicio, en la fase 4). |
| `orden` | number | De menor a mayor; los que no tienen orden van al final, por título. |

**servicios** (`src/content/servicios/`)
`titulo`* · `titulo_corto` **[cambio]** · `grupo`* select [Mantenimiento, Capacitaciones, Instalaciones] · `resumen`* ≤ 140 · `imagen` · `imagen_alt` (obligatorio si hay `imagen`) · `opciones` list de string · `descripcion` markdown · `norma` string · `en_menu` boolean · `orden` number

## 3. Páginas
| URL | Contenido |
|---|---|
| `/productos/` | H1, filtro por clase de fuego y una sección por categoría (en su `orden`), cada una con un H2 que enlaza a la categoría y sus tarjetas. |
| `/productos/[categoria]/` | Migas, H1, descripción si la hay, contador "N productos", filtro y tarjetas. Una categoría sin productos muestra un estado vacío con enlaces a `/productos/` y a WhatsApp. |
| `/productos/[categoria]/[producto]/` | Migas · foto (o estado tipográfico) y galería · sello UL y origen · H1 · resumen · pictogramas con su significado · formulario "Agregar a cotización" · enlace al PDF si lo hay · tablas de especificaciones · descripción · hasta 3 relacionados de la misma categoría. |
| `/servicios/` | H1 y una sección por grupo con servicios (los grupos vacíos no salen), con tarjetas horizontales. |
| `/servicios/[servicio]/` | Migas · H1 · descripción · aside con norma (si la hay), formulario y enlace a WhatsApp · hasta 3 servicios relacionados (primero los del mismo grupo). |

**SEO por ficha:** `<title>` = `titulo | nombre_comercial` y description = `resumen`. JSON-LD `BreadcrumbList` en cada página con migas, `Product` en la ficha de producto (name, description, image absoluta si existe, category, url; **sin `offers`**: no hay precio y no se buscan rich results de producto) y `Service` en la de servicio (name, description, serviceType = grupo, provider LocalBusiness con el `nombre_comercial`).

**Mega-menú desde el contenido:** Productos = una columna por categoría (por `orden`), cuyo título **enlaza** a `/productos/[categoria]/`, con sus productos `en_menu` (etiqueta `titulo_corto`). Servicios = una columna por grupo con algún servicio `en_menu`; el título es texto. Los enlaces del menú de la fase 1 que no tienen ficha real desaparecen (ver preguntas en `plan.md`).

**Filtro:** solo por clase de fuego, en `/productos/` y en las categorías con al menos 2 clases distintas. Botones de radio nativos ("Todas" y las clases presentes) dentro de un `fieldset` que sin JS queda `hidden`: sin JS se ve la lista completa. El contador de resultados va en `aria-live="polite"`, la URL se sincroniza con `?clase=K` (la entrada por clase del Inicio, en la fase 4, enlaza ahí) y, si no hay resultados, sale un aviso con enlace a WhatsApp. No se filtra por tipo ni por origen: el origen y la certificación ya los separan las categorías, y el tipo agrupa 1 o 2 productos por categoría.

**"Agregar a cotización" (fase 2 = marcado; fase 3 = comportamiento):** `<form method="get" action="/cotizacion/" data-cotizar>` con `tipo`, `slug` y `titulo` ocultos, un select `opcion` (si hay 2 o más capacidades u opciones; con 1, texto fijo y un campo oculto; con 0, nada), `cantidad` (number 1–999, valor 1) y un botón rojo de submit. En la fase 2, enviar lleva a `/cotizacion/` con la query; en la fase 3, el script intercepta el submit y la query sirve de respaldo sin JS.

## 4. Diseño (brief Impeccable, modo Persuade, dentro del Direction contract de la fase 0 §6)
- **Trabajo:** comparar y pedir. La acción de la categoría ("agregar a cotización") vive en cada tarjeta en su forma funcional, no como un enlace a otra página.
- **Prueba propia:** los pictogramas de clase de fuego (A triángulo, B cuadrado, C círculo, D estrella, K octógono, monocromos en `marca` con la letra) son el sistema de iconos de tarjetas, filtro y ficha. Las especificaciones usan el formato de la tarjeta de control: rejilla de 1px `linea`, etiquetas ≥ 17px semibold en `marca` y valores en tabular-nums.
- **Tarjeta de producto:** foto sin recorte sobre `superficie` (`object-contain`, 1:1) con el sello UL encima; pictogramas; título; resumen; formulario compacto. La foto y el título forman un solo enlace (la imagen de la tarjeta lleva `alt=""` porque el título ya da el nombre). La tarjeta `destacado` ocupa 2 columnas en horizontal y rompe la rejilla uniforme. **Estado sin foto:** panel `papel` con el `titulo_corto` en display condensado (wdth 75, 800) en `marca` y los pictogramas en grande. Nunca una foto de stock ni un icono genérico.
- **Tarjeta de servicio:** horizontal y apilada (no en rejilla), con el título y el resumen a la izquierda, la norma como dato y el formulario a la derecha.
- **Prohibido** (constitución §4.2): eyebrows o etiquetas encima del H1 (el grupo o la categoría van en las migas, no encima del título), rejilla de icono+título+texto, emojis y banderas (el origen va en texto) y cualquier precio.
- **Estados:** hover, focus-visible, active y disabled en enlaces, radios, select, cantidad y botón; vacío (categoría sin productos, filtro sin resultados, ficha sin foto ni datos); error nativo de `cantidad` fuera de 1–999.

## 5. Criterios de aceptación
1. `npm run build` termina sin errores y genera `dist/productos/index.html`, un `index.html` por cada categoría de `src/content/categorias/` y por cada producto en `dist/productos/<categoria>/<producto>/`, `dist/servicios/index.html` y uno por servicio. `npm run check` y `npm test` pasan.
2. El build **falla** si: (a) un producto apunta a una categoría que no existe (mensaje con el id del producto y de la categoría); (b) un JSON tiene `imagen` sin `imagen_alt`; (c) un `resumen` pasa de 140 caracteres; (d) algún `href` o `src` interno de `dist/**/*.html` no resuelve a un archivo de `dist/` (lo comprueba `scripts/verificar-enlaces.mjs`, que forma parte de `npm run build`).
3. Hay un JSON por cada una de las 19 fichas de `referencias/capelo/catalogo.md` (16 productos y 3 servicios) y 4 categorías. Ningún dato técnico está fuera de `catalogo.md`.
4. Los títulos de columna de Productos del mega-menú (escritorio y móvil) son enlaces a su categoría, y todos los enlaces del menú resuelven (criterio 2d).
5. En una ficha sin foto ni datos (p. ej. `luces-de-emergencia`) no aparecen etiquetas vacías, "undefined" ni `<img>` roto; se ve el estado tipográfico.
6. Sin JS, `/productos/` muestra todos los productos y no muestra el filtro. Con JS, al elegir "K" quedan solo los productos con clase K, el contador lo anuncia, la URL pasa a `?clase=K` y, al recargar, el filtro sigue aplicado. Todo se maneja con teclado.
7. Cada tarjeta y cada ficha tiene un `form[data-cotizar]` con `action="/cotizacion/"` y los campos `tipo`, `slug`, `titulo` y `cantidad`, más `opcion` si hay opciones.
8. Cada ficha tiene su `<title>` y meta description propios y JSON-LD válido (`Product` o `Service` y `BreadcrumbList`), sin `price` ni `offers`.
9. `public/admin/config.yml` declara `categorias`, `productos` y `servicios` (folder, json) con los mismos nombres de campo, la misma obligatoriedad y las mismas opciones de select que los schemas. En modo local (prueba manual) se puede crear, editar y borrar un producto, y el JSON aparece o desaparece en `src/content/productos/`.
10. En 375 px no hay scroll horizontal en ninguna página nueva; el botón de la ficha se ve sin pasar de la foto y el título. Contraste AA y foco visible. No hay precios, emojis ni fuentes prohibidas en `src/`.
