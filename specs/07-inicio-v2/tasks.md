# Tareas, fase 7 (estructura del inicio v2)

Antes de empezar, cada tarea de UI lee `referencias/ref-seguridad-diseno.md` y la captura indicada. La referencia manda en el layout; la accesibilidad y la verdad no se negocian (spec, "Prioridad del brief"). Contenido inicial: `propuesta.md` §4. Sin precios ni cifras inventadas.

## G0: base

**[x] T1. Esquema del inicio v2.** `src/content.config.ts`, `src/content/paginas/inicio.json`, `public/admin/config.yml`. Aplicar plan D2: añadir los bloques y los campos nuevos de diapositiva (`icono`, `etiqueta`, `fondo`, `fondo_alt` con `conAlt`) y borrar `clientes*`, `cierre_*`, `credenciales_*` y `blog_*`. Rellenar `inicio.json` con el contenido real de la propuesta: 4 beneficios, 4 perfiles, 5 lugares y 4 riesgos del plan (con los slugs reales: clase K → `acetato-de-potasio-k`; eléctricos → `co2-bc`, `co2-bc-ul`; combustibles y uso general → `pqs-abc`, `pqs-abc-ul`; papel y madera → `agua-presurizada`, `pqs-abc`), 5 pasos, `opiniones: []`, 3 pestañas de nosotros y las 7 preguntas en 3 categorías. En el CMS, `icono` es un select con los nombres de T3 y `productos` una relación múltiple a `productos`.
Hecho cuando: `npm run build` valida el esquema, el CMS muestra un grupo plegable por bloque y no queda ningún campo sin uso.

**[x] T2. Horario estructurado y mensajes de la barra.** Los mismos 3 archivos (después de T1) más `src/content/ajustes/sitio.json`. `horario[]` añade `dias_semana` (lista 1–7), `desde` y `hasta` ("HH:MM"): L–V 08:30–18:00 y sábado 08:30–16:00. Añadir `mensajes_barra[]`: "Desde 2007 en protección contra incendios", "Trabajamos con la NTP 350.043 y la NFPA 10", "Empresa formal: RNP, Cámara de Comercio de Lima y ASNEEX".
Hecho cuando: el build pasa y los dos campos se editan en el CMS (Ajustes).

**[x] T3. Iconos.** `src/components/Icono.astro`. Añadir, si faltan (trazo 2, viewBox 24, estilo Lucide): `flame`, `shield-check`, `graduation-cap`, `signpost`, `home`, `store`, `building`, `truck`, `clipboard-check`, `map-pin`, `clock`, `calendar`, `search`, `arrow-up`, `badge-check`, `message-circle`.
Hecho cuando: cada nombre se renderiza y los existentes no cambian.

**[x] T4. Mensajes de formulario y distritos.** `src/lib/contacto.ts`, `src/lib/contacto.test.ts`, `src/lib/distritos.ts`. `mensajeFormulario(saludo: string, campos: [string, string][], urlWeb: string)` omite los campos vacíos; `mensajeContacto` pasa a usarla sin cambiar su salida. `distritos.ts` exporta `DISTRITOS` (43 de Lima y 7 del Callao, por orden alfabético) más "Fuera de Lima".
Hecho cuando: los tests existentes siguen pasando y un test nuevo comprueba el formato de "Quiero cotizar" con `Distrito: Miraflores`.

**[x] T5. Horario de Lima.** `src/lib/horario.ts`, `src/lib/horario.test.ts`. `estaAbierto(horario, fecha: Date): boolean` y `proximosDias(horario, desde: Date, n): Date[]` (solo días con atención), calculados en `America/Lima` con `Intl`.
Hecho cuando: hay tests para sábado 15:59 (abierto) y 16:00 (cerrado), domingo (cerrado) y una fecha UTC que en Lima sigue siendo el día anterior.

**[x] T6. Pestañas compartidas.** `src/lib/pestanas.ts`. `iniciarPestanas(raiz: HTMLElement)`: roles ARIA, `aria-selected`, roving tabindex, flechas, Home y End, `hidden` en los paneles inactivos. Sin JavaScript no oculta nada (el JS es el que añade `hidden`).
Hecho cuando: lo importan T12, T13, T17 y T19 sin duplicar la lógica.

**[x] T7. Lógica del plan.** `src/lib/plan.ts`, `src/lib/plan.test.ts`. `recomendar(riesgosElegidos, reglas)` devuelve los tipos (`clase`) y los slugs de productos sin duplicados; sin riesgos, el resultado es "uso general" (PQS ABC). No calcula cantidades.
Hecho cuando: hay tests para cocina más eléctricos (K y CO2) y para la lista vacía.

## G1: secciones (en paralelo; cada una en `src/components/inicio/` salvo que se diga otra cosa)

**[x] T8. Barra superior.** `src/components/BarraSuperior.astro`. Rotador de `mensajes_barra` (5 s, pausa con hover o foco, `aria-live="off"` mientras rota solo, sin rotación con `reduce`) y estado "Abierto ahora · hasta las 6 p. m." / "Cerrado ahora" con `estaAbierto`, actualizado cada 60 s. Teléfono y WhatsApp a la izquierda. Captura `ref-seg-01`. Impeccable: `layout.md`, `animate.md`.
Hecho cuando: cumple el criterio 2 de la spec.

**[x] T9. Héroe en panel.** `src/components/HeroeSlider.astro`. Reescribir el markup según el criterio 3 y plan D4/D8, conservando la lógica actual de intervalo, pausa y `reduce`. Panel con esquinas de encuadre y miniaturas a la derecha (icono, etiqueta y barra de progreso en la activa); sin REC ni reloj. Solo la primera diapositiva carga su `fondo` con `fetchpriority="high"`; las demás, `lazy`. Captura `ref-seg-01` y `ref-seg-10` (móvil). Impeccable: `layout.md`, `typeset.md`, `colorize.md`, `animate.md`.
Hecho cuando: a 1366 px reproduce la composición de la captura con contenido de Capelo, a 375 px las miniaturas se deslizan en una fila y el contraste AA se cumple sobre los dos tipos de fondo.

**[x] T10. Beneficios y perfiles.** `Beneficios.astro`, `Perfiles.astro`. Una franja de 4 tarjetas con icono bajo el héroe y "¿Dónde necesita protección?" con 4 tarjetas que enlazan a `?lugar=<id>#plan`. Impeccable: `layout.md`.
Hecho cuando: el contenido sale de `inicio.json` y los enlaces llevan el `lugar` correcto.

**[x] T11. Índice pegado.** `IndicePagina.astro`. Criterio 5 y plan D9; enlaces a `#servicios`, `#productos`, `#plan`, `#preguntas`, `#contacto`; scroll horizontal en móvil. Captura `ref-seg-03` (parte superior). Impeccable: `layout.md`.
Hecho cuando: al bajar, la sección activa cambia y "N de 5" se actualiza.

**[x] T12. Servicios con pestañas.** `Servicios.astro`, `src/content/servicios/venta-de-extintores.json`, `src/content/servicios/instalacion-de-senales-de-seguridad.json`. Pestañas "Lo más pedido" (los 4 primeros por `orden`) más una por `grupo`, con contador; tarjetas altas de imagen con chip de grupo, título y resumen (`ImagenTarjeta` si no hay imagen); un pie "¿No sabe cuál necesita?" con enlaces al plan y "Ver los N servicios". Los JSON nuevos copian la estructura de `recarga-de-extintores.json`, con textos prudentes y `imagen_referencia` donde toque. Captura `ref-seg-03`. Impeccable: `layout.md`, `typeset.md`.
Hecho cuando: existen `/servicios/venta-de-extintores/` y `/servicios/instalacion-de-senales-de-seguridad/` y las pestañas cumplen el criterio 4.

**[x] T13. Productos con filtros.** `Productos.astro`. Pestañas "Destacados" (`productosPortada`) más una por categoría con productos; tarjeta con imagen `contain`, categoría, clases de fuego, distintivo "Certificado UL" si la categoría es `certificados-ul`, "Ver ficha" y `AgregarCotizacion`. Sin precio. Debajo, la banda "Arme su plan de protección en 3 pasos" que enlaza a `#plan`. Captura `ref-seg-04`. Impeccable: `layout.md`.
Hecho cuando: los filtros cambian la rejilla con teclado y ratón, y "Agregar a cotización" sube el contador del header.

**[x] T14. Plan de protección.** `PlanProteccion.astro`. Criterio 6, plan D6: 3 pasos (radio de lugares, casillas de riesgos y select de tamaño), con el resultado en vivo mediante `recomendar`; lee `?lugar=` al cargar; `plan_aviso` visible junto al resultado; "Agregar a mi cotización" y "Enviar por WhatsApp" (`mensajeFormulario` con Lugar, Riesgos, Tamaño y Sugerencia). Atajos 1–5 solo dentro del componente. Captura `ref-seg-05`. Impeccable: `layout.md`, `clarify.md`.
Hecho cuando: elegir "cocina con aceites" sugiere el acetato de potasio K y lo agrega al carrito, y no aparece ninguna cantidad.

**[x] T15. Marcas y cómo trabajamos.** `Marcas.astro`, `Proceso.astro`. Marcas como texto grande (sin carrusel ni conteos); 5 pasos numerados más el panel lateral de WhatsApp con el horario real (sin "24/7"). Impeccable: `layout.md`, `typeset.md`.
Hecho cuando: el contenido sale de `inicio.json` y `sitio.json`.

**[x] T16. Opiniones y franja de datos.** `Opiniones.astro`, `Franja.astro`. Opiniones: devuelve nada si la lista está vacía; si hay reseñas, carrusel con "01 / NN" y pestañas por nombre (captura `ref-seg-06`). Franja: años desde `fundacion`, número de productos, número de servicios y "NTP 350.043 · NFPA 10". Impeccable: `layout.md`.
Hecho cuando: con `opiniones: []` no hay HTML de la sección y la franja solo muestra valores calculados.

**[x] T17. Nosotros con pestañas.** `Nosotros.astro`. Título, imagen (o `ImagenTarjeta`), 3 pestañas desde `nosotros_pestanas` (markdown con `marked`) y la lista `sitio.credenciales` con check. Impeccable: `layout.md`.
Hecho cuando: cumple el criterio 4 y muestra las credenciales.

**[x] T18. Preguntas frecuentes.** `Preguntas.astro`, `src/lib/seo.ts`, `src/lib/seo.test.ts`. Buscador (sin tildes ni mayúsculas), categorías con contador y `<details>`; "Sin resultados" con enlace a WhatsApp. `faqPage()` genera el JSON-LD. Impeccable: `layout.md`, `clarify.md`.
Hecho cuando: buscar "recarga" filtra la lista y el test de `faqPage` pasa.

**[x] T19. Contacto: cotizar o agendar.** `Contacto.astro`. Criterio 7 y plan D5. Izquierda: título "Cotice o agende su visita", las dos opciones como pestañas, 3 pasos, la tarjeta de WhatsApp, el horario y la dirección. Derecha: el formulario activo con "Así llegará su mensaje". Servicios: los de la colección más "Compra de extintores" y "Otro"; distritos: `DISTRITOS`; días: `proximosDias(…, 10)`; franjas: "Mañana (8:30 a 12:30)" y "Tarde (14:00 a 18:00)". Captura `ref-seg-07`. Impeccable: `layout.md`, `clarify.md`.
Hecho cuando: enviar con campos vacíos muestra "Faltan N datos" y marca los campos; con datos válidos abre `wa.me/51954150054` con el formato de la propuesta y el distrito elegido.

## G2: composición

**[x] T20. Inicio.** `src/pages/index.astro`, `src/layouts/Base.astro`. Componer las secciones en el orden del criterio 1, con `id` para el índice, fondos alternos (`superficie` y `papel`), los JSON-LD `LocalBusiness` y `FAQPage`, y el botón "subir" (aparece a partir de 600 px de scroll, encima del de WhatsApp). Borrar del inicio lo que ya no se usa (banda, cierre); `TarjetaPortada` sigue si otras páginas la usan.
Hecho cuando: `npm run build` y `npm test` pasan y el inicio respeta el orden de la spec.

## G3: verificación (revisor)

**[x] T21. Verificación con navegador.** A 1366 y 375 px: comparar con `ref-seg-01, 03, 04, 05, 07, 10`; probar con el teclado el héroe, las pestañas, el índice, el plan y los dos formularios; revisar el texto de la URL de WhatsApp (distrito correcto); emular `prefers-reduced-motion`; Lighthouse móvil; buscar cifras, precios o "24/7" no respaldados.
Hecho cuando: hay un informe con capturas, Lighthouse con accesibilidad 100 y ningún criterio de la spec queda en rojo.
