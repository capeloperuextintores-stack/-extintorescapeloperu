# Fase 6: rediseño al estilo de Grupo Sercom (header, mega-menú, inicio, tarjetas, footer)

## Qué y por qué
El usuario pide que la web de Capelo replique **el inicio, el menú y el footer** de gruposercom.pe: header oscuro con despliegue de productos, todas las secciones del inicio en el mismo orden y **tarjetas visuales para todos los productos y servicios**, conservando los colores de Capelo. Las imágenes serán de referencia (Canva) hasta que el cliente las cambie por fotos reales.

Referencia medida: `referencias/sercom-diseno.md` y `referencias/capturas/sercom-*.png`.

## Límite legal
Se replican estructura, layout, jerarquía, tamaños y comportamiento. **No** se copian textos, fotos, logos de clientes, logos de certificadoras ni la marca de Sercom. Todo el contenido sale de `src/content/` (datos reales de Capelo). Sin cifras, clientes ni sellos inventados.

## Prioridad del brief
1. Lo que el usuario pide explícitamente (parecido a Sercom: slider en el héroe, rejillas de tarjetas, títulos de sección centrados, botón Contacto rojo, botón verde de WhatsApp en la sección de contacto) **gana** sobre las prohibiciones estéticas de Impeccable y de la constitución §4.2 en esta fase.
2. Se mantienen sin excepción: accesibilidad AA, contraste, teclado, `prefers-reduced-motion`, sin cifras inventadas, sin emojis, sin texto con degradado, sin precios.
3. Colores: los tokens de Capelo (constitución §3). El rojo de Sercom se traduce al azul `marca` en las regiones de marca (topbar) y al `accion` en los botones; el casi negro de Sercom, a `noche`.
4. Tipografía: se conserva **Archivo** (Sercom usa Designer, de pago). El display condensado 800 en mayúsculas de Archivo cumple el papel de Designer y repite el "EXTINTORES" del logo de Capelo.

## Alcance
- Barra superior, cabecera, mega-menús de Productos y Servicios, menú móvil.
- Página de inicio completa (`/`).
- Tarjetas: de portada (inicio) y de listado (productos y servicios), siempre con imagen o tarjeta gráfica de reemplazo.
- Pie de página.
- Formulario de contacto reutilizable (inicio y `/contacto/`).
- Contenido nuevo del inicio editable en el CMS.
- Imágenes de referencia generadas con Canva y marcadas con `imagen_referencia: true`.

## Fuera de alcance
- Cabecera con foto de las páginas interiores (banda de 330 px del listado de Sercom), filtros laterales y paginación: no lo pidió; queda para cuando lleguen los productos nuevos.
- Mega-menú "Unidades de negocio" (Capelo no tiene unidades; ver plan D5).
- Lista nueva de productos y servicios: la dará el usuario después.

## Criterios de aceptación
1. **Topbar** (≥1280 px): fondo `marca`, correo y teléfono a la izquierda, redes a la derecha; oculta por debajo de 1280 px.
2. **Header**: fondo `noche`, fijo arriba (`sticky top-0`) y sin cambios al hacer scroll; logo a la izquierda; ítems con icono SVG (Inicio, Productos, Servicios, Nosotros, Galería, Blog); a la derecha botón **Contacto** rojo (`accion`) y botón blanco **Cotización** con icono de carrito y contador. Por debajo de 1280 px: icono de carrito con contador y hamburguesa.
3. **Mega-menú Productos**: panel oscuro centrado en el header, una columna por categoría con título en `llama` (enlace a la categoría), hasta 8 productos por columna y pie "Ver todos los productos". **Servicios**: igual, una columna por grupo. Se abren con hover (ratón), clic y teclado; Escape cierra y devuelve el foco; abrir uno cierra el otro.
4. **Menú móvil**: panel `noche`, acordeón por Productos y Servicios con `aria-expanded`, botones Contacto y Cotización, foco atrapado, Escape cierra.
5. **Inicio**, en este orden: héroe slider · banda de categorías · servicios (tarjetas) · clientes (solo si hay datos) · productos (hasta 12 tarjetas) · marcas (solo si hay datos) · nosotros con 3 datos calculados · credenciales · blog (si hay posts) · contacto (datos + formulario) · franja de cierre · footer.
6. **Slider**: botones anterior, siguiente, puntos y pausa, todos `button` con nombre accesible; una diapositiva visible a la vez, las demás `hidden`; avanza solo cada 7 s salvo con `prefers-reduced-motion: reduce` (entonces nunca avanza solo); se pausa con hover o foco dentro; un solo `h1` en la página.
7. **Tarjetas visuales**: toda tarjeta de producto, servicio, categoría y post muestra una imagen; si el JSON no tiene `imagen`, se ve la tarjeta gráfica de reemplazo (fondo `marca`, título condensado blanco y pictogramas) con la **misma proporción**, y la rejilla no se descuadra.
8. **Footer**: fondo `noche`, 5 columnas (marca con redes · categorías de productos · servicios · empresa · contacto) y barra inferior con © año y razón social, "Todos los derechos reservados" y credenciales en texto.
9. **CMS**: todos los textos nuevos del inicio (diapositivas, títulos y subtítulos de sección, clientes, marcas, nosotros, cierre) se editan en Sveltia; `imagen_referencia` aparece como casilla en productos, servicios, categorías, diapositivas y nosotros.
10. **Productos futuros**: crear un producto en el CMS (sin tocar código) genera su página, su tarjeta en `/productos/` y en su categoría, su entrada en el mega-menú (casilla "Mostrar en el menú" marcada por defecto) y, si es destacado o entra en los 12 primeros por orden, su tarjeta en el inicio. Crear una categoría la añade al mega-menú, a la banda del inicio y al footer.
11. `npm run build` pasa (incluye el verificador de enlaces) y `npm test` pasa.
12. A 1366 y 375 px el inicio, el header abierto y el footer siguen el layout de las capturas de Sercom (verificación con navegador, tarea final).
13. Accesibilidad: contraste AA en todo texto (también sobre las imágenes, gracias al degradado de `noche`), foco visible, objetivos táctiles de 44 px, Lighthouse móvil accesibilidad 100.
