# Tareas: fase 9 (tipografía y tarjetas)

Antes de cada tarea de UI: leer `craft-floor.md` de Impeccable y la sección del plan que se cita. Medidas, tokens y anatomía: `plan.md`. Solo datos reales: si falta un dato, el elemento no se pinta (sin cadenas vacías, sin "—").
Grupos: las tareas de un mismo grupo no comparten archivos y pueden ir en paralelo. G2 empieza cuando acaba G1; G3, cuando acaba G2; G4 puede ir en paralelo con G2 y G3 (solo depende de G1); G5, cuando acaban G3 y G4; G6 es la última.

## G0 Capturas de antes (revisor)
0. Hacer capturas de antes del inicio, `/productos/`, `/productos/extintores-portatiles/`, la ficha `pqs-abc`, `/servicios/` y la ficha `recarga-de-extintores`, en 360, 768, 1024, 1280, 1366 y 1920, en `scratchpad/fase9/antes/`.
   Hecho cuando: hay 36 PNG y la lista está en el informe.

## G1 Base
1. **Tokens y utilidades** — `src/styles/global.css`, `specs/00-constitucion.md`. Impeccable `typeset.md`, `colorize.md`; design-system.
   Escribe §1 y §2 del plan tal cual: tokens, `tipo-*`, `cifras`, `escaparate`, `enlace-estirado`, los pesos de la base y `.prosa h2`. En la constitución, §3: Tipografía (roles y escala nueva), Sombras (`suave` en reposo y `elevada` en hover) y Radios (`lg` 12 px para tarjetas).
   Hecho cuando: `npm run build` pasa; en un `.astro` de prueba (o en el devtools), `class="tipo-seccion"` da `font-stretch: 75%` y `font-size` de 28 px a 360 y de 52 px a 1920; la constitución ya no dice "una sola sombra".
2. **Precarga de fuente e icono check** — `src/layouts/Base.astro`, `src/components/Icono.astro`. Impeccable `optimize.md`.
   `import archivoLatin from '@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2?url'` y `<link rel="preload" href={archivoLatin} as="font" type="font/woff2" crossorigin>` en el `<head>`. Añadir `check: '<path d="M20 6 9 17l-5-5"/>'` a Icono.
   Hecho cuando: en `dist/index.html` hay un único preload `.woff2` y su URL existe en `dist/_astro/`; `<Icono name="check" />` compila.
3. **Datos de tarjeta** — `src/lib/catalogo.ts`, `src/lib/catalogo.test.ts`.
   `fichaCorta(d: { capacidades?, agente?, presentaciones?, origen? }): { nombre: string; valor: string }[]` devuelve en este orden y como máximo 3: Capacidad (`capacidades.join(' · ')`), Agente (si no es `'No aplica'`), Presentación (`presentaciones.join(' / ')`), Origen (si no es `'No aplica'`); omite los vacíos. `puntosIncluye(md?: string, max = 3): string[]` devuelve el texto de los primeros `max` ítems `- ` de la primera lista markdown, sin el punto final ni `**`.
   Hecho cuando: `npx vitest run src/lib/catalogo.test.ts` pasa con casos de pqs-abc (3 filas: Capacidad, Agente, Presentación), manometros (0 filas), descripción sin lista (`[]`) y la de `instalacion-de-senales-de-seguridad` (3 puntos).

## G2 Piezas compartidas (tras G1)
4. **Media de tarjeta** — `src/components/ImagenTarjeta.astro`. Impeccable `colorize.md`, `polish.md`.
   En `contain`: el contenedor lleva `escaparate` y la foto `bg-transparent mix-blend-multiply object-contain p-5` (se quita `bg-superficie` en ese caso; en `cover` se queda). Respaldo sin foto: fondo `marca` con `radial-gradient(120% 100% at 100% 0%, var(--color-marca-oscuro), transparent 60%)`; el título en `tipo-seccion text-2xl! text-white` (condensado y en mayúsculas; `text-2xl!` gana al tamaño de la utilidad); el icono o los pictogramas en `llama`. Se mantiene el zoom `group-hover:scale-[1.04]` con `ease-salida`.
   Hecho cuando: compila; en `/productos/extintores-portatiles/` la foto de pqs-abc se ve sobre el escaparate sin rectángulo blanco y la tarjeta de agua (sin foto) muestra el respaldo con degradado tonal y los pictogramas.
5. **Botón Cotizar** — `src/components/AgregarCotizacion.astro`. ui-ux-pro-max (estados, táctil).
   Nueva `variante="boton"`: el mismo `<form data-cotizar>` con `tipo`, `slug`, `titulo`, `opcion` = `opciones[0] ?? ''` y `cantidad` = 1 ocultos; solo un botón `min-h-11 rounded-md bg-accion px-4 font-semibold text-white` con el icono `cart` y el texto "Cotizar" + `<span class="sr-only"> {titulo}</span>`; `relative z-10` en el form; el `<p role="status" data-cotizar-aviso>` queda con `min-h-5 text-sm`. Las variantes `compacta` y `amplia` no cambian. Estados: hover `accion-hover`, active `translate-y-px`, focus anillo `marca`, disabled.
   Hecho cuando: compila; un clic en "Cotizar" añade 1 unidad a la cotización (el contador de la cabecera sube) y el aviso sale sin mover la rejilla.

## G3 Tarjetas (tras G2)
6. **Tarjeta de producto** — `src/components/TarjetaProducto.astro`, `src/components/inicio/Productos.astro`; borrar `src/components/inicio/TarjetaDestacada.astro`. Impeccable `bolder.md`, `polish.md`, `adapt.md`; ui-ux-pro-max; frontend-design.
   Anatomía exacta del plan §3 "Producto", con el patrón de tarjeta del plan §2 y `fichaCorta()`. h3 > `<a data-estirado class="enlace-estirado ...">`; sin enlace en la imagen. `Productos.astro` usa `<TarjetaProducto producto={p} categoria={p.data.categoria.id} />`, con su h2 en `tipo-seccion` y su subtítulo en `tipo-entradilla`, y sin antetítulo.
   Hecho cuando: compila; pqs-abc muestra el chip "Portátil", 3 pictogramas, una mini ficha de 3 filas, Cotizar y Ver ficha; pqs-abc-ul muestra además el sello UL; manometros muestra el resumen y ningún dl vacío; un clic en la mini ficha abre la ficha; Tab: título → Cotizar → Ver ficha, con el anillo alrededor de la tarjeta; altura igual por fila en 360, 768 y 1366; ninguna referencia a `TarjetaDestacada` en `src`.
7. **Tarjeta de servicio** — `src/components/TarjetaServicio.astro`. Impeccable `bolder.md`, `adapt.md`; ui-ux-pro-max.
   Anatomía del plan §3 "Servicio". Icono del grupo: Mantenimiento `wrench`, Capacitaciones `graduation-cap`, Instalaciones `signpost` (los mismos que `inicio/Servicios.astro`). Lista con `puntosIncluye(d.descripcion)`; la `norma` solo si existe. Pie: `AgregarCotizacion variante="boton" opciones={d.opciones ?? []}` + "Ver servicio" con `sr-only` del título.
   Hecho cuando: compila; en `/servicios/` las 4 tarjetas tienen el chip de grupo sobre la foto, las de señales y recarga muestran "Incluye" con 3 puntos y ninguna muestra un formulario; la misma altura por fila en 360, 768 y 1366.
8. **Servicios del inicio** — `src/components/inicio/Servicios.astro`. Impeccable `polish.md`, `typeset.md`.
   Plan §3 "Servicio en el inicio": h2 en `tipo-seccion`, subtítulo en `tipo-entradilla`, se quita el antetítulo (la prop y su línea); los títulos de tarjeta en `tipo-seccion text-2xl!` (condensado, sobre foto, como en la referencia); chip con icono; "Ver el servicio →".
   Hecho cuando: compila; el texto blanco sobre la foto da ≥ 4.5:1 en axe; la flecha se mueve en hover; no quedan `[font-stretch` en el archivo.
9. **Perfiles** — `src/components/inicio/Perfiles.astro`. Impeccable `bolder.md`, `adapt.md`.
   Plan §3 "Perfil"; h2 en `tipo-seccion`, sin antetítulo. Rejilla de 1 / 2 / 4 columnas.
   Hecho cuando: compila; cada perfil es un solo `<a>` con un nombre accesible = título + texto; en 360 la foto no pasa de 220 px de alto; hover con elevación.
10. **Beneficios y proceso** — `src/components/inicio/Beneficios.astro`, `src/components/inicio/Proceso.astro`. Impeccable `layout.md`, `polish.md`.
   Plan §3 "Beneficio" y "Paso del proceso". Proceso: h2 en `tipo-seccion`, sin antetítulo; la `<ol>` conserva la semántica y el número va `aria-hidden`.
   Hecho cuando: compila; en Beneficios no hay ninguna caja de fondo por ítem; en Proceso, el filete une los discos y no lo hace tras el último; en 360 nada se desborda.

## G4 Títulos y roles (tras G1; en paralelo con G2-G3)
Regla de las tareas 11 a 16: h1 → `tipo-titulo text-marca`; h2 de sección → `tipo-seccion` (color del contexto: `text-noche` sobre claro, blanco sobre azul); títulos de elementos en listas (posts, álbumes, columnas) → `tipo-tarjeta`; el párrafo bajo un título → `tipo-entradilla`; teléfonos, horarios y cifras → `cifras`. Se quita todo `[font-stretch:75%]`, `style="font-stretch..."`, `uppercase` + `leading-*` sobrante y toda prop o línea de `antetitulo`. Impeccable `typeset.md`.
11. `src/components/inicio/Marcas.astro`, `Opiniones.astro`, `Preguntas.astro`.
    Hecho cuando: compila y `grep -E "antetitulo|font-stretch" ` en los 3 archivos no devuelve nada.
12. `src/components/inicio/Nosotros.astro`, `Contacto.astro`, `PlanProteccion.astro`.
    Hecho cuando: igual que la 11.
13. `src/components/HeroeSlider.astro`, `src/components/inicio/Franja.astro`. Impeccable `bolder.md`.
    Título del héroe: `tipo-display` (se quita el clamp en línea); cifras de la franja: `tipo-display cifras` a `text-5xl`.
    Hecho cuando: compila; a 360 el título del héroe no corta palabras ni se desborda, y a 1920 mide como mucho 86 px.
14. `src/pages/productos.astro`, `src/pages/productos/[categoria]/index.astro`, `src/pages/productos/[categoria]/[producto].astro`. Impeccable `layout.md`.
    Más la cabecera de categoría del plan §3 "Categoría" en `productos.astro`. En la ficha, el h1 pasa a `tipo-titulo` y la capacidad grande a `tipo-display cifras`.
    Hecho cuando: compila; en `/productos/` cada sección arranca con la banda de categoría (miniatura, h2, "N productos"); ningún `style="font-stretch` en los 3 archivos.
15. `src/pages/servicios.astro`, `src/pages/servicios/[servicio].astro`, `src/pages/nosotros.astro`.
    Hecho cuando: compila; el h1 de `/servicios/` es condensado y mide de 36 a 76 px.
16. `src/pages/contacto.astro`, `src/pages/cotizacion.astro`, `src/pages/404.astro`, y luego `src/pages/blog.astro`, `src/pages/blog/[slug].astro`, `src/pages/galeria.astro` (son dos tareas: 16a con los tres primeros y 16b con los tres últimos).
    Hecho cuando: compila; `grep -rE "text-h2 font-bold|font-stretch" src/pages` no devuelve nada.

## G5 Limpieza del CMS (tras G3 y G4)
17. **Quitar los antetítulos de los datos** — `src/pages/index.astro`, `src/content.config.ts`, `src/content/paginas/inicio.json`.
    Hecho cuando: `npm run build` pasa y `grep -r antetitulo src` no devuelve nada.
18. **Quitar los antetítulos del CMS** — `public/admin/config.yml`.
    Hecho cuando: `grep antetitulo public` no devuelve nada y `/admin/` carga la colección Inicio sin errores en la consola.

## G6 Verificación (revisor, con navegador sobre `npx astro preview`)
19. **Verificación completa.** Skills: `webapp-testing`/`agent-browser`, Impeccable `audit.md` y `typeset.md` (§Verify), ui-ux-pro-max (checklist), `code-review`.
    Anchos: 360, 768, 1024, 1280, 1366 y 1920. Páginas: inicio, `/productos/`, `/productos/extintores-portatiles/`, `/productos/accesorios/`, la ficha `pqs-abc`, `/servicios/`, la ficha `recarga-de-extintores`, nosotros, contacto, cotización, blog, un artículo, galería y 404.
    En cada combinación: `scrollWidth === clientWidth`; tarjetas con la misma altura por fila y botones alineados; 1 / 2 / 3-4 columnas; títulos sin desbordar ni cortar palabras; cuerpo ≥ 16 px; áreas táctiles ≥ 44 px (móvil y tablet); el botón de WhatsApp no tapa un "Cotizar". Teclado: Tab en una tarjeta de producto y una de servicio (orden y anillo). Clic en "Cotizar" → el contador sube. axe: 0 violaciones serias o críticas. Lighthouse móvil en el inicio y en la ficha: rendimiento ≥ 90, accesibilidad 100, SEO ≥ 90 y CLS ≤ 0.05. `grep -rE "antetitulo|font-stretch:75|tracking-wider" src` → vacío (salvo `global.css`).
    Capturas de después en `scratchpad/fase9/despues/`, con los mismos nombres que las de antes, mirando con Read cada pareja de inicio, listado y servicios en 360, 768 y 1366.
    Hecho cuando: el informe lista cada comprobación con su valor medido y las rutas de las capturas, sin fallos abiertos.
