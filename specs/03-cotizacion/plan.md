# Plan de la fase 3

## Archivos
| Archivo | Cambio |
|---|---|
| `src/lib/carrito.ts` + `carrito.test.ts` | Nuevo. Lógica pura, persistencia y mensaje. |
| `src/lib/catalogo.ts` + `catalogo.test.ts` | Añade `indiceCotizacion()`. |
| `src/components/AgregarCotizacion.astro` | Región de aviso + `<script>` que intercepta el submit. |
| `src/components/Cabecera.astro` | `<script>` del contador y latido. |
| `src/pages/cotizacion.astro` | Marcado completo de la página (estático, todo con `hidden` hasta que el script decide). |
| `src/scripts/cotizacion.ts` | Nuevo. Comportamiento de la página. |

No cambian: `BotonWhatsApp`, la barra superior, el menú ni los enlaces de WhatsApp existentes (decisión 9).

## API de `src/lib/carrito.ts` (contrato entre tareas)
Solo sintaxis TS borrable (Node la ejecuta con type stripping, como `sitio.ts`): nada de `enum` ni `namespace`; imports con extensión `.ts`.
```ts
export type Tipo = 'producto' | 'servicio';
export interface Item { id: string; tipo: Tipo; slug: string; titulo: string; opcion: string; cantidad: number } // opcion '' = sin opción
export interface Cliente { nombre: string; empresa: string; distrito: string; comentario: string }
export interface Estado { items: Item[]; cliente: Cliente }
export const CLAVE = 'capelo-cotizacion-v1', EVENTO = 'cotizacion:cambio', MIN = 1, MAX = 999, LIMITE_URL = 4000;
export function crearId(tipo, slug, opcion): string            // `${tipo}:${slug}:${opcion}`
export function limitar(n: unknown): number                    // entero en [1, 999]; NaN → 1
export function agregar(items, nuevo: Omit<Item,'id'>): Item[] // fusiona por id, suma y limita
export function quitar(items, id): Item[]
export function cambiarCantidad(items, id, n): Item[]
export function cambiarOpcion(items, id, opcion): Item[]       // recalcula id; si choca, fusiona en la existente
export function leer(texto: string | null): Estado             // nunca lanza; descarta ítems inválidos
export function serializar(e: Estado): string
export function construirMensaje(items, cliente, urlWeb): string
export function enlaceCotizacion(numero, items, cliente, urlWeb): { url: string; mensaje: string; excede: boolean }
export function cargar(): Estado                               // localStorage con try/catch
export function guardar(e: Estado): void                       // try/catch + dispatchEvent(new CustomEvent(EVENTO))
```
Todas las funciones de lista devuelven arrays nuevos (sin mutar). `cargar`/`guardar` son las únicas que tocan `window`; no se testean.

## Contrato de marcado de `/cotizacion/` (T05 escribe, T06 usa)
- `[data-cot-vacia]`, `[data-cot-lista]` (contiene `[data-cot-bloque="producto"]` y `[data-cot-bloque="servicio"]`, cada uno con su `h2` y un `ul`), `[data-cot-form]`: todos con `hidden` inicial.
- `<template data-cot-fila>`: un `li` con `[data-titulo]` (un `a`), `[data-opcion-select]` (select con label), `[data-opcion-texto]`, `[data-menos]`, `input[data-cantidad]`, `[data-mas]`, `[data-quitar]`.
- `#cot-nombre`, `#cot-empresa`, `#cot-distrito`, `#cot-comentario`; error en `#cot-nombre-error` (vacío, `hidden`).
- `[data-cot-largo]` (aviso + `textarea[readonly]` + botón `[data-copiar]`), `[data-cot-enviado]` (enlace `[data-enlace-wa]` + botón `[data-vaciar]`), `[data-cot-deshacer]`, `[role="status"][data-cot-estado]`.
- `<script type="application/json" id="cot-datos">`: `{ "whatsapp": "...", "urlWeb": "https://extintorescapeloperu.com/cotizacion/", "indice": { "producto:pqs-abc": { "titulo": "...", "href": "/productos/extintores/pqs-abc/", "opciones": ["6 kg", ...] }, ... } }`.

## Decisiones
1. **Clave con versión** `capelo-cotizacion-v1` (la de §5); el valor es `{ items, cliente }`. Un formato futuro usa `-v2` y migra o descarta.
2. **Lectura tolerante:** `JSON.parse` en try/catch; cada ítem se valida (tipo en el enum, `slug` `^[a-z0-9-]+$`, `titulo` 1–200, `opcion` ≤ 100, cantidad limitada) y los inválidos se descartan; los campos de cliente se recortan a su `maxlength`. Así un `localStorage` manipulado no rompe la página ni inyecta HTML (todo se pinta con `textContent`).
3. **Fusión** por `tipo:slug:opcion` con tope 999 (si se pasa, queda en 999 y el aviso lo dice).
4. **Mensaje:** saludo fijo de §5 (no `saludo_whatsapp`), `×` (U+00D7), orden de inserción dentro de cada bloque, campos de una línea con espacios colapsados, comentario con sus saltos, todo recortado. `urlWeb` = `new URL('/cotizacion/', Astro.site)`.
5. **Límite 4000 caracteres** de URL: wa.me redirige a api.whatsapp.com y los límites de cabecera de servidores rondan 8 KB; 4000 deja margen y cabe en ~60 ítems. Al exceder: textarea + copiar + chat con saludo corto. Nada se recorta en silencio.
6. **Índice del catálogo embebido** en `/cotizacion/` (`indiceCotizacion()` en build): da opciones para el select de la lista, el enlace a la ficha y valida la query (título canónico, opción permitida). Ítems guardados que ya no estén en el catálogo se muestran con su título guardado, sin select ni enlace.
7. **Query:** solo la procesa el script de `/cotizacion/`, luego `history.replaceState(null, '', '/cotizacion/')`. El script de `AgregarCotizacion` hace `preventDefault`, así que con JS la query nunca se genera.
8. **Envío:** `window.open(url, '_blank', 'noopener')` dentro del submit (gesto del usuario). Con `noopener` no se puede detectar el bloqueo, por eso siempre aparece el enlace de respaldo `[data-enlace-wa]`. La lista se conserva; "Vaciar lista" borra ítems y cliente (equipo compartido) con "Deshacer" en memoria.
9. **Botón flotante y enlaces de WhatsApp sin cambios:** sirven para consultas generales; el contador del header ya señala la lista. Menos código y nada que sincronizar en 7 componentes.
10. **Contador = número de líneas**, no unidades ("100" extintores no informa nada en un globo de 20 px).
11. **Sin flash de "vacía":** los tres estados empiezan `hidden`; el script muestra uno. `<noscript>` cubre el caso sin JS.
12. **Validación:** `novalidate` en el form; al enviar, si `nombre.trim()` está vacío: texto "Escriba su nombre para que sepamos a quién responder." en `#cot-nombre-error`, `aria-invalid`, `aria-describedby` y foco. El error se quita al escribir.
13. **Foco tras quitar:** al botón "Quitar" de la siguiente fila, o al `h1` (con `tabindex="-1"`) si la lista queda vacía. Cada acción se anuncia en `[data-cot-estado]`.
