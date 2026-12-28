# 11 · Carrusel de portada: foto grande e interactivo

Pedido del cliente: la foto tiene que verse grande y corresponder al tema; más ancho y mejor distribuido; mejor contenido; más interactivo.
Reglas: Impeccable (`reference/craft-floor.md`), luego ui-ux-pro-max. Tokens de `src/styles/global.css`. Sin dependencias nuevas.

## T1 · Esquema, CMS y contenido
- `diapositivas[]`: añadir `pregunta` (opcional) y `opciones` (lista 0-4 de `{ texto, respuesta, enlace_texto?, enlace? }`, por defecto `[]`). Si hay opciones, `pregunta` es obligatoria (superRefine). Lo mismo en `public/admin/config.yml`, con hints claros en español.
- Hint de `fondo`: "16:9, 1920×1080 px, con lo importante a la derecha: el texto va a la izquierda".
- Contenido de `inicio.json`, tal cual en la tabla de abajo.

## T2 · Diseño de `HeroeSlider.astro`
**Escritorio (lg+)**: sección a todo el ancho de la ventana, sin marco, sin esquinas decorativas y sin columna lateral. Alto `clamp(36rem, 82svh, 50rem)`. La foto cubre toda la sección (`object-cover`, posición derecha-centro). El texto va en el contenedor `max-w-7xl` de la web, columna izquierda de 36-38rem como máximo.
Velo: degradado horizontal ligado al fin de la columna de texto (no a % de pantalla): casi opaco bajo el texto (AA aunque la foto sea blanca: texto ≥ 4.5, acento grande ≥ 3) y transparente ≈ 18rem después, de modo que la mitad derecha de la foto se vea limpia. Velo corto abajo para la barra de temas.
**Móvil y tablet (< lg)**: la foto va ARRIBA, limpia y a todo el ancho (alto ≈ 52vw, mínimo 15rem, máximo 26rem; `object-position` 78 % centro) y se funde con `noche` en su borde inferior. Texto debajo, sobre `noche`. Nada de texto sobre foto.
**Sin `fondo` pero con `imagen`** (Venta): la mitad derecha (lg) o la franja superior (móvil) es un panel `superficie` con el producto grande, entero (`object-contain`); el texto a la izquierda sobre la trama.
**Barra de temas**: abajo, dentro del contenedor, sustituye a las miniaturas. Cuatro pestañas iguales en fila (icono + etiqueta + barra de progreso), más anterior, siguiente y pausa. En móvil: solo iconos con etiqueta corta que quepa a 360 px sin desplazar, y los tres controles en otra fila. Áreas ≥ 44 px. Va antes en el DOM que las diapositivas, como ahora.
Titular: máximo 3 líneas en lg+, 4 en móvil. Se conservan `h1` en la primera y `h2` en el resto.
Movimiento: fundido actual y un acercamiento lento de la foto activa (escala 1 → 1.05), solo `motion-safe`, solo transform.

## T3 · Interacción
- **Pregunta por diapositiva**: `pregunta` + `opciones` como botones (`aria-pressed`). Al elegir, aparece la `respuesta` en una región `aria-live="polite"`, con el enlace de la opción si tiene, y el botón verde pasa a un mensaje de WhatsApp con el tema y la opción ("Hola, … Recarga: ya lo usé"). Reutiliza el armado de enlaces wa.me de `src/lib/`. Volver a pulsar la opción la quita. La zona de respuesta reserva su alto: elegir no mueve la página ni recorta nada.
- Elegir una opción deja el carrusel en pausa (el botón muestra "Reproducir").
- **Deslizar** con el dedo (pointer/touch, umbral 48 px, solo si domina el eje horizontal, `touch-action: pan-y`); no se dispara al pulsar botones o enlaces.
- Flechas del teclado en la barra, anterior y siguiente circulares.
- La pausa por puntero solo cuando está sobre el texto o la barra, no sobre la foto. Todo lo demás (reproducir, `:focus-visible`, movimiento reducido, fuera de pantalla, `data-vista`, carga diferida, `fetchpriority` de la primera) se conserva.
- Las diapositivas ocultas no reciben foco. Sin JS: se ve la primera con sus botones; pregunta y barra ocultas (`scripting:none`).

## Contenido
`intervalo_segundos`: 8. Conservar iconos, enlaces e `imagen_referencia` no mencionados.
1. **Recarga** (wrench) — título "Extintor recargado," acento "listo para actuar". Texto: "Recargamos y damos mantenimiento según la NTP 350.043 y la NFPA 10. Se lo entregamos con su tarjeta de control." Fondo `/images/uploads/heroe-recarga.jpg`, alt "Técnico con guantes y gafas revisa el manómetro de un extintor rojo en el taller". Botones: "Programar recarga" → `/cotizacion/?tipo=servicio&slug=recarga-de-extintores`; segundo "Ver servicios" → `/servicios/`. Pregunta "¿Cómo está su extintor?":
   - "Ya venció" → "Le toca recarga y revisión. Díganos cuántos tiene y de qué tipo, y le cotizamos."
   - "Ya lo usé" → "Recárguelo aunque haya sido un solo disparo: después de usarlo puede perder presión."
   - "La aguja no está en verde" → "La presión no es la correcta y podría fallar. Hay que revisarlo cuanto antes."
2. **Capacitación** (graduation-cap) — "Su personal," / "preparado ante el fuego". Texto: "Enseñamos a reconocer el tipo de fuego y a usar el extintor correcto, con práctica." Fondo `/images/uploads/ref/heroe-capacitacion-practica.jpg`, alt "Personas practicando con un extintor sobre fuego real al aire libre". Pregunta "¿Sabe qué extintor usar si arde…?":
   - "Papel o madera" → "Es fuego clase A: agua, espuma o polvo químico ABC."
   - "Gasolina" → "Es fuego clase B: espuma, CO2 o polvo químico ABC. Nunca agua."
   - "Un tablero eléctrico" → "Es fuego clase C: CO2 o polvo químico ABC. Nunca agua."
   - "Aceite de cocina" → "Es fuego clase K: acetato de potasio. Nunca agua."
3. **Venta** (shield-check) — "El extintor correcto" / "para cada riesgo". Texto: "Portátiles y rodantes, con opciones de certificación UL. Cargados, o vacíos para distribuidores." Sin fondo; imagen actual. Pregunta "¿Qué necesita proteger?":
   - "Casa u oficina" → "Un PQS ABC portátil cubre los riesgos más comunes." enlace "Ver portátiles" → `/productos/extintores-portatiles/`
   - "Equipos eléctricos" → "El CO2 no deja residuos en sus equipos." enlace a la ficha co2-bc
   - "Cocina de restaurante" → "Para aceites y grasas, acetato de potasio clase K." enlace a la ficha acetato-de-potasio-k
   - "Almacén o industria" → "Los rodantes llevan más carga para áreas grandes." enlace "Ver rodantes" → `/productos/extintores-rodantes/`
4. **Señales** (signpost) — "Que todos sepan" / "por dónde salir". Texto: "Instalamos señales de evacuación, de extintores y de zonas de riesgo, visibles desde lejos." Quitar `imagen`/`imagen_alt`. Pregunta "¿Qué quiere señalizar?":
   - "Rutas de evacuación" → "Salidas y flechas que guían hasta la zona segura."
   - "Extintores" → "Una señal sobre cada equipo para encontrarlo al instante."
   - "Zonas de riesgo" → "Advertencias a la vista antes de entrar al área."
Verificar que las respuestas no contradigan las fichas de producto; si alguna lo hace, avisar.

## Listo cuando
- [x] `npm test`, `npx astro check`, `npm run build` y el chequeo de enlaces sin errores.
- [x] Test unitario de la lógica nueva que quede en `src/lib/`.
- [x] 5 anchos sin scroll horizontal, axe sin fallos graves, contraste con foto blanca, Lighthouse móvil ≥ 90.

## Fichas por opción
El cliente pidió ver qué extintor es, para qué riesgo, y señales que llamen la atención.
- `opciones[]` admite `imagen`, `imagen_alt` (obligatoria con imagen), `nombre`, `clases` (A/B/C/D/K) e `imagen_referencia`.
- Si hay 2 o más opciones y todas tienen foto, un panel de fichas sustituye a `fondo`/`imagen`: a la derecha en lg+ (4 fichas van en 2×2 si el panel mide menos de 34rem) y en la franja superior en móvil y tablet.
- Cada ficha (foto, sellos de clase, nombre y riesgo) es un botón sincronizado con la opción del mismo orden.

## Fotos definitivas (24-12-2026; sustituyen a los fondos y textos alternativos de la tabla de arriba)
Fotos reales de cámara, sin IA ni fundidos (el cliente rechazó las generadas), solo recortadas; el encuadre lo hace el CSS. Son imágenes de referencia hasta tener fotos propias, salvo las de productos de Capelo.
- Foto de fondo a todo el ancho (16:9, 1920 px) con el texto encima y un velo ligero solo tras la columna, por pedido del cliente. En móvil y tablet la foto va arriba.
- Enviadas por el cliente el 24-12-2026: `heroe-recarga.jpg` (Recarga), `heroe-capacitacion.jpg` (Capacitación), `capacitacion-empresa.jpg` (tarjeta de uso y manejo), `practica-fuego-real.jpg` (Nosotros, en el inicio), `taller-revision.jpg` (Cómo trabajamos), `valvula-y-manguera.jpg` (banda del plan), `recarga-prueba-presion.jpg` (tarjeta de recarga) y `senal-extintor.jpg` (ficha de Señales). Origen y permiso por confirmar: siguen como `imagen_referencia`.
- Venta: a todo el ancho desde xl, `heroe-venta.jpg` (foto con letreros de clases de fuego enviada por el cliente el 25-12-2026; pared prolongada a la izquierda y arriba para el texto, y sin el rótulo superior "Extintores Perú", que repetía el título; en celular, sin el técnico); por debajo de xl, la misma foto (franja en móvil y tablet, recuadro en lg). Al elegir una opción en xl se ven el nombre y los sellos de clase.
- Venta (fichas): `riesgo-pqs.jpg` y `riesgo-co2.jpg` de los productos de la web; `riesgo-acetato.jpg` y `riesgo-rodante.jpg` recortados de la foto de línea completa de Capelo (miniatura de su vídeo h4i9X8WCNZ8).
- Venta: foto acercada (la línea completa llega al borde derecho), sin acercamiento animado; columna de texto de 25rem desde xl y respuesta de 21.5rem para no tapar el rodante.
- Señales: a todo el ancho desde xl, `heroe-senales.jpg` (letreros enviados por el cliente, con la pared prolongada a la izquierda); por debajo de xl, la misma foto (franja en móvil y tablet, recuadro en lg). `letreros-seguridad.jpg`: tarjeta del servicio.
- Señales (fichas): `ref/senal-evacuacion.jpg` Pexels 14290014, `ref/senal-riesgo.jpg` Pexels 18241245.
- `ref/heroe-senales-salida.jpg` y `ref/heroe-capacitacion-practica.jpg` ya no se usan.

## Avance y vista móvil (24-12-2026)

- [x] Avance: 5 s por diapositiva. El cursor no lo detiene (solo 1,5 s si va a un botón justo antes del cambio) y elegir una opción da 12 s. Pausan del todo el botón Pausar y el foco de teclado. Con `prefers-reduced-motion` avanza igual, sin barrido.
- [x] Cambio: barrido con franja roja (0,85 s) y texto escalonado; el tema que viene avisa "Sigue en N s" y su foto se carga antes.
- [x] Menos de 1024 px: título y texto sobre `fondo_movil` (vertical, `heroe-movil-*.jpg`), luego temas, pregunta, opciones, respuesta y WhatsApp.
- [x] Al elegir, el botón verde dice "Cotizar esta opción" y lleva la opción al mensaje.
- [x] Puntos sobre la foto (`opciones[].punto`, en %): tocarlos equivale a su botón y un foco de luz señala el objeto. Salen solo si todas las opciones lo tienen (hoy: Recarga, Venta y Señales). Si se cambia una foto, hay que corregir sus puntos en el panel.
- [x] Menos de 1024 px: contenido centrado, pausa en la esquina de la foto; Venta sin el técnico para que los extintores se vean más grandes.

## Seis temas (24-12-2026)

- [x] Repuestos (`heroe-repuestos.jpg`, foto de accesorios enviada por el cliente, con 4 puntos: válvula, manómetro, gabinete y pedestal) y Primeros auxilios (`heroe-auxilios.jpg`, foto Pro de Canva `MAEuGv-Tc04`, usada dentro de un diseño de Canva; imagen de referencia: reemplazar por una foto real del curso). Límite del panel: 6.
- [x] Con más de 4 temas, la fila se desliza en móvil y tablet y centra el tema activo.
- [x] Movimiento: la foto y sus puntos se acercan o alejan despacio (`[data-camara]`), la cámara va al punto elegido, la foto entra con profundidad en el barrido y en celular la diapositiva sigue el dedo. Pausar lo detiene todo; con "reducir movimiento" no hay cámara ni barrido.
- [x] Capacitación con video (enviado por el cliente el 25-12-2026, recreación): `capacitacion-polvo.mp4` (1280×720, 312 KB) y `capacitacion-polvo-movil.mp4` (720×850, 194 KB), recortados más de cerca, sin sonido y en bucle. La foto `heroe-capacitacion-polvo.jpg` es el primer cuadro y se ve primero; el video se descarga cuando se acerca su turno y no con "reducir movimiento" ni ahorro de datos. Se cambia en el panel: Video de fondo.
- [x] Visita guiada en la foto: los puntos son botones con "+" que dicen su nombre por turnos (y al pasar el ratón); al elegir uno, la cámara se acerca, se ilumina el producto y sale una tarjeta con Cotizar y Siguiente. En celular la tarjeta ocupa el lugar del texto. Se cierra con la X, Escape o al cambiar de diapositiva.
