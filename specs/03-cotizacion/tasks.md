# Tareas de la fase 3: cotización por WhatsApp

Lee antes `spec.md` y `plan.md` de esta carpeta y `specs/00-fundacion/spec.md` §5 (formato del mensaje). Grupos: las tareas de un mismo grupo no comparten archivos y pueden ir en paralelo. Impeccable = `~/.claude/plugins/marketplaces/impeccable/plugin/skills/impeccable/reference/`. En toda tarea de UI aplica además `harden.md` (estados vacío, error, deshabilitado, foco, hover) y las prohibiciones de la constitución §4.2. Usa solo tokens existentes (`marca`, `accion`, `accion-hover`, `chispa`, `linea`, `borde-campo`, `superficie`, `papel`, `tinta`). Todo texto dinámico con `textContent`, nunca `innerHTML`. Ningún precio.

## Grupo A (sin dependencias)

**[x] T01. Lógica del carrito** · `src/lib/carrito.ts`, `src/lib/carrito.test.ts`
Implementa la API exacta de plan §"API" y las decisiones 1–5. Tests con `node:test` + `assert`: (a) el ejemplo de §5 da el texto idéntico carácter por carácter; (b) sin servicios se omite el bloque SERVICIOS y su línea en blanco, y lo mismo con PRODUCTOS; (c) campos opcionales vacíos o solo espacios omiten su línea; (d) ítem sin opción sin paréntesis; (e) agregar dos veces el mismo id suma; 600 + 600 = 999; (f) `cambiarOpcion` hacia una opción existente fusiona; (g) `leer(null)`, `leer('{roto')`, `leer('[]')` y un ítem con `tipo: 'x'` devuelven estado vacío o filtrado sin lanzar; (h) `enlaceCotizacion` con 80 ítems largos da `excede: true` y con 2 ítems `false` y una `url` que empieza por `https://wa.me/51954150054?text=`.
Hecho cuando: `npm test` pasa con todos esos casos.

**[x] T02. Índice del catálogo para la cotización** · `src/lib/catalogo.ts`, `src/lib/catalogo.test.ts`
Añade `indiceCotizacion(productos, servicios)` → `Record<string, { titulo, href, opciones: string[] }>` con claves `producto:<id>` y `servicio:<id>`; `href` `/productos/<data.categoria.id>/<id>/` y `/servicios/<id>/`; opciones = `capacidades ?? []` u `opciones ?? []`. Tipos estructurales, sin `astro:content`.
Hecho cuando: `npm test` pasa con un caso de producto con 2 capacidades y un servicio sin opciones.

## Grupo B (depende de T01; T05 depende también de T02)

**[x] T03. Agregar sin navegar** · `src/components/AgregarCotizacion.astro` · Impeccable: `harden.md`, `clarify.md`
Añade bajo la fila del botón un `<p role="status" data-cotizar-aviso class="text-sm min-h-5">` vacío. `<script>` (Astro lo agrupa una vez aunque haya muchas tarjetas): delega `submit` en `document` para `form[data-cotizar]`, `preventDefault`, lee `FormData`, `cargar()` → `agregar()` → `guardar()`. Escribe en el aviso de ese form "Agregado: N × Título (opción). " + enlace "Ver cotización" a `/cotizacion/` (si llegó a 999, "Cantidad máxima: 999."). Restablece la cantidad a 1. El formulario GET queda intacto como respaldo.
Hecho cuando: `npm run check` pasa; en `npm run dev`, agregar desde una tarjeta de `/productos/` no cambia la URL, escribe el aviso y `localStorage['capelo-cotizacion-v1']` contiene el ítem.

**[x] T04. Contador del header** · `src/components/Cabecera.astro` · Impeccable: `animate.md`, `colorize.md`
`<script>`: al cargar, en `EVENTO` y en `storage` (solo si `e.key === CLAVE`) cuenta `cargar().items.length`; `hidden` si 0; texto `N` o `99+`; `aria-label` del enlace "Lista de cotización, N ítems" (1 → "1 ítem"; 0 → "Lista de cotización"). Si el número sube en la misma pestaña, el globo late una vez (scale 1 → 1.25 → 1, 300 ms, ease-out) solo dentro de `@media (prefers-reduced-motion: no-preference)`; estilo en `<style>` del componente.
Hecho cuando: `npm run check` pasa; en dev, agregar sube el número y late; con otra pestaña abierta el número cambia sin recargar; con la lista vacía el globo no se ve.

**[x] T05. Marcado de /cotizacion/** · `src/pages/cotizacion.astro` · Impeccable: `layout.md`, `typeset.md`, `clarify.md`, `harden.md`
Escribe el contrato de marcado de plan §"Contrato" con `getCollection` + `indiceCotizacion` para `#cot-datos` y `<script>import '../scripts/cotizacion.ts';</script>`. Composición: `h1` "Lista de cotización" (`tabindex="-1"`); en `lg` rejilla de 12 columnas, lista en 7–8 y formulario en 4–5 con `position: sticky` bajo el header; en móvil, apilados. Filas con borde de 1px `linea`, título semibold en `marca`, opción y cantidad en `tabular-nums`, stepper −/+ de 44 px con `aria-label` "Restar uno a <título>"/"Sumar uno a <título>" (el script los completa), "Quitar" como botón de texto con icono. Formulario: labels visibles encima, "(opcional)" en los opcionales, `maxlength` 80/120/60/500, `autocomplete` de spec, `novalidate`; botón rojo `accion` a todo el ancho "Enviar cotización por WhatsApp" con icono de WhatsApp; debajo, la línea de privacidad en texto pequeño. Estado vacío con el texto y los tres enlaces actuales. `<noscript>`: "Para armar la lista necesita JavaScript. También puede pedir su cotización directamente:" + enlace WhatsApp.
Hecho cuando: `npm run check` y `npm run build` pasan y `dist/cotizacion/index.html` contiene `id="cot-datos"` con al menos una clave `producto:` y todos los selectores del contrato.

**[x] T06. Comportamiento de /cotizacion/** · `src/scripts/cotizacion.ts` · Impeccable: `harden.md`, `clarify.md`
Lee `#cot-datos`. Al cargar: procesa la query (plan, decisiones 6 y 7: valida `tipo` y `slug` contra el índice, título del índice, opción solo si está en sus opciones o, sin opciones, vacía; cantidad con `limitar`), anuncia y limpia con `replaceState`. Pinta desde `cargar()` clonando `<template data-cot-fila>`; bloques sin ítems ocultos; muestra vacía o lista+form. Eventos: −/+/campo cantidad (`change`, limitar y reescribir), select de opción (`cambiarOpcion`), quitar (decisión 13), `input` del form → guarda `cliente`; re-pinta en `EVENTO` y en `storage` sin pisar el campo que tiene el foco. Envío: decisión 12; si `excede`, muestra `[data-cot-largo]` con el mensaje y `[data-copiar]` (`navigator.clipboard.writeText`, anuncia "Mensaje copiado" o, si falla, selecciona el textarea) y abre el chat con el saludo corto; si no, `window.open(url, '_blank', 'noopener')`. Tras enviar muestra `[data-cot-enviado]` con `[data-enlace-wa]` = la misma URL. Vaciar: guarda el estado previo en memoria, vacía, muestra `[data-cot-deshacer]`.
Hecho cuando: `npm run check` pasa y en dev se cumplen los criterios 4, 5, 7 y 9 de la spec.

## Grupo C (depende de todo lo anterior)

**[x] T07. Verificación con navegador** · sin archivos (solo se corrige lo que falle, devolviéndolo a su tarea)
`npm test`, `npm run check` y `npm run build`. Luego con `npm run preview` y el navegador (Playwright o Chrome MCP), **sustituyendo antes `window.open` por una función que guarda la URL en `window.__wa`** para no abrir WhatsApp:
1. En `/productos/extintores/`, elegir una capacidad, cantidad 3 y agregar desde una tarjeta: la URL no cambia, aparece el aviso con "Ver cotización" y el contador muestra 1.
2. En una ficha de servicio, agregar con cantidad 2; repetir en una ficha de producto con la misma capacidad del paso 1: el contador muestra 2 y la línea del producto suma.
3. En `/cotizacion/`: cambiar una cantidad con +, cambiar la opción, quitar una línea; el contador y `localStorage` acompañan.
4. Recargar: lista y datos del cliente siguen ahí.
5. Abrir una segunda pestaña en `/productos/`, agregar otro ítem: la primera pestaña lo muestra sin recargar.
6. Enviar sin nombre: error en línea, `aria-invalid`, foco en Nombre, `window.__wa` sin definir.
7. Con nombre, empresa y comentario: decodificar `window.__wa` y comprobar que empieza por `https://wa.me/51954150054?text=` y que el texto respeta §5 (bloques, líneas omitidas, URL final); `[data-enlace-wa]` tiene la misma URL; la lista sigue; "Vaciar lista" y "Deshacer" funcionan.
8. `/cotizacion/?tipo=producto&slug=<real>&titulo=x&cantidad=2` y otra con un slug falso (criterio 4); `localStorage` con `'{roto'` (criterio 9).
9. axe en `/cotizacion/` vacía y con ítems; recorrido solo con teclado; captura a 360 px y a 1280 px.
Hecho cuando: los 9 pasos pasan; adjunta las dos capturas y la URL de wa.me decodificada.

## Pendientes

- Comprobar en un móvil real que el texto largo llega entero a WhatsApp.
- Decidir si se oculta el botón flotante de WhatsApp en /cotizacion/.
- Confirmar si "Vaciar lista" debe borrar los datos del cliente (hoy sí los borra).
