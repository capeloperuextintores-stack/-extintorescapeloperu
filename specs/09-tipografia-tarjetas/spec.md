# Fase 9: tipografía y tarjetas

## Por qué
El usuario: "La tipografía, las tarjetas, falta mucho, muy simple, las tarjetas hay que mejorar."

Diagnóstico (capturas de `scratchpad/final/` a 360, 768 y 1366 px, comparadas con `referencias/capturas/ref-seg-03/04`):
1. **No hay sistema tipográfico, solo clases sueltas.** El inicio usa títulos condensados en mayúsculas (`[font-stretch:75%]` copiado en 15 sitios), pero las páginas internas ponen el h1 a `text-h2 font-bold` de ancho normal (Servicios, Nosotros, Contacto, Blog...) y Productos lo pone en `text-display`. El mismo rol cambia de tamaño, ancho y peso según la página.
2. **El título de la tarjeta pesa lo mismo que el cuerpo** (`text-base font-semibold`, 17 px): la jerarquía título > dato > texto no existe. El grupo del servicio es un antetítulo en mayúsculas (prohibido por Impeccable y por la constitución).
3. **La tarjeta parece un formulario.** El bloque "Capacidad u opción + Cantidad + Agregar a cotización" ocupa casi la mitad de cada tarjeta de producto y de servicio: tres controles, un select a ancho completo y un botón rojo enorme. En la referencia, la tarjeta solo tiene "Cotizar" y "Ver ficha".
4. **Los datos reales no se ven.** Capacidades, agente, cargado/vacío y certificación existen en el contenido, pero la tarjeta solo muestra el origen y el resumen. En la referencia, lo que vende es la mini ficha de especificaciones.
5. **Las superficies son planas.** Foto sobre blanco puro dentro de una caja blanca; el respaldo sin foto es un bloque azul plano de 300 px; la sombra no cambia de forma con el hover; no hay chips ni sellos.
6. **Enlaces duplicados.** La imagen es un segundo enlace oculto (`aria-hidden`) y el título otro: un clic en el hueco de la tarjeta no hace nada.

## Qué
Un sistema tipográfico de una sola familia (Archivo variable, ejes `wght` y `wdth`) con roles fijos y escala fluida de 360 a 1920 px, y una anatomía nueva de tarjeta (producto, servicio, perfil, categoría, beneficio y paso del proceso) con datos reales, superficies con profundidad y una sola zona clicable.

## Decisiones
- **Una familia: Archivo.** Su eje de ancho (62 a 125) da dos voces de una sola descarga: display condensado y negro, como el "EXTINTORES" del logo, y cuerpo de ancho normal. Una segunda familia de cuerpo no aporta nada que Archivo a `wdth 100` no tenga (es legible en español, con tildes y la ñ en el subset latin) y añadiría un archivo bloqueante. La de la referencia (Inter) está prohibida.
- **Antetítulos fuera.** Impeccable los prohíbe sin excepción y la constitución también. Se borran de los componentes, del schema, de `inicio.json` y del CMS. El título de sección lleva todo el peso; debajo puede ir una entradilla (`*_subtitulo`, ya existe).
- **La tarjeta no tiene formulario.** "Cotizar" añade 1 unidad de la primera opción al carrito (la opción y la cantidad se cambian en la ficha o en /cotizacion/, que ya tiene el select). La elección completa vive en la ficha (`variante="amplia"`).
- **"Incluye" del servicio** sale de la primera lista markdown de `descripcion` (primeros 3 puntos). No hay campo nuevo ni texto inventado; si la descripción no tiene lista, el bloque no sale.

## Criterios de aceptación
1. Ningún `.astro` contiene `[font-stretch:75%]`, `font-stretch: 75%` en línea ni `tracking-wider` en un título: todos usan las utilidades `tipo-*` de `global.css`.
2. Todos los h1 de página usan `tipo-titulo`; todos los h2 de sección, `tipo-seccion`; todos los títulos de tarjeta, `tipo-tarjeta`. Medido en el navegador: el h1 mide entre 36 y 76 px y el h2 entre 28 y 52 px, de 360 a 1920.
3. Cero antetítulos: `grep -r antetitulo src public` no devuelve nada.
4. Tarjeta de producto: sin `<select>` ni `<input type=number>`; muestra solo los datos que existen (probar con `pqs-abc`, que lo tiene todo, y con `manometros`, que no tiene nada) y un clic en cualquier punto de la tarjeta (fuera de los botones) abre la ficha.
5. Una sola zona clicable por tarjeta (enlace estirado): ningún `<a>` con `aria-hidden` o `tabindex="-1"` en tarjetas; con teclado, Tab recorre título → Cotizar → Ver ficha y el foco dibuja un anillo alrededor de toda la tarjeta.
6. Las tarjetas de una fila tienen la misma altura y los botones quedan alineados abajo, en 360, 768, 1024, 1280, 1366 y 1920.
7. Contraste AA en chips, sellos y texto sobre foto (medido con axe: 0 violaciones serias o críticas); áreas táctiles ≥ 44 px en móvil y tablet.
8. La fuente latin de Archivo se precarga; Lighthouse móvil: CLS ≤ 0.05, rendimiento ≥ 90, accesibilidad 100 en el inicio y en una ficha.
9. Sin glass, sin degradado en texto, sin sombras duras desplazadas, sin `border-left` de color, sin emojis.
10. Capturas antes y después en los 6 anchos, revisadas con Read.
