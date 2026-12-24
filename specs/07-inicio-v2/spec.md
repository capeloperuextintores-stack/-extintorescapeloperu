# Fase 7: inicio v2 al estilo Vigicam Perú (estructura)

## Qué y por qué
El usuario pide replicar en el inicio de Capelo **las secciones, el diseño visual, la estructura, el orden lógico y la interactividad** de su otra web, Vigicam Perú (`referencias/ref-seguridad-diseno.md`), con tema de extintores, formularios que envían por WhatsApp y un héroe con fondo a sangre e iconos. "Ahorita, la estructura": cada sección queda como un componente independiente, con contenido inicial real, interactividad básica y edición 1:1 en el CMS, para desarrollarla después por separado. La propuesta aprobada es `propuesta.md`.

## Prioridad del brief
1. Replicar la referencia (orden, layout, pestañas, índice pegado, panel del héroe, formularios con vista previa) gana sobre las preferencias estéticas de Impeccable y de la constitución §4.2.
2. No se negocian: accesibilidad AA (teclado, foco visible, objetivos de 44 px, `prefers-reduced-motion`), la verdad (sin precios, sin cifras, reseñas, garantías ni "24/7" inventados) y sin emojis.
3. Tokens de Capelo (constitución §3) y fuente Archivo. El oscuro de Vigicam pasa a `noche`, su rojo a `accion` y su verde de WhatsApp se queda en `whatsapp`.

## Alcance
- Inicio `/` completo, en el orden de la tabla de `propuesta.md` §1.
- Barra superior: rotador de mensajes y estado "Abierto ahora".
- Esquema del CMS para todo el contenido nuevo; 2 servicios nuevos (venta de extintores e instalación de señales de seguridad).

## Fuera de alcance
- Header, mega-menús, menú móvil, footer y páginas interiores, incluido `/contacto/` y su formulario: no cambian.
- Cantidades en el plan de protección (hasta tener una regla validada por el cliente), reseñas (hasta tener reales), chat IA, "Comparar", QR de la visita.
- Servicios "por confirmar" de `propuesta.md` §4.

## Criterios de aceptación
1. **Orden**: héroe · beneficios · perfiles · índice pegado · servicios · productos · banda del plan · plan de protección · marcas · cómo trabajamos · opiniones (solo si hay) · franja de datos · nosotros · preguntas · contacto · footer. Un solo `h1`.
2. **Barra superior** (≥1280 px): el rotador cambia cada 5 s, se pausa con hover o foco y no rota con `reduce`. "Abierto ahora / Cerrado ahora" se calcula con la hora de `America/Lima` a partir del horario estructurado del CMS y se actualiza cada 60 s. Sin JavaScript no se muestra ningún estado.
3. **Héroe**: fondo a sangre (imagen del CMS con velo `noche` o, si no hay imagen, un fondo generado por código con degradado `noche`→`marca`, trama e icono grande); chip con icono, `h1` con acento en `accion`, 2 CTA. Una lista de miniaturas con icono hace de selector (`button` con `aria-pressed` o patrón tabs); la activa muestra una barra de progreso del intervalo. Avance cada `intervalo_segundos`, pausa con hover o foco y botón de pausa; con `reduce` no avanza solo ni anima. En móvil, las miniaturas en una fila deslizable.
4. **Pestañas** (servicios, productos, nosotros, contacto): patrón ARIA tabs (`role=tablist/tab/tabpanel`, flechas, Home y End); sin JavaScript, todo el contenido es visible.
5. **Índice pegado**: queda fijo bajo el header, marca con `aria-current` la sección visible y muestra "N de 5".
6. **Plan de protección**: 3 pasos (lugar, riesgos de opción múltiple, tamaño); el resultado lista tipos de extintor con productos reales del catálogo, un aviso visible ("orientativo; la cantidad se define en la visita técnica"), un botón "Agregar a mi cotización" (carrito existente) y otro "Enviar por WhatsApp". Las tarjetas de perfil abren el plan con el lugar ya elegido (`?lugar=…#plan`). No muestra cantidades.
7. **Formularios**: Cotizar (nombre*, teléfono, servicio*, distrito*, detalle) y Agendar (nombre*, servicio*, día*, franja*, distrito*, referencia); vista previa en vivo; validación con mensaje "Faltan N datos" y campos marcados (`aria-invalid` y texto, no solo color); se abre `wa.me/<sitio.whatsapp>` con el formato de `propuesta.md` §5. El distrito enviado es el elegido (prueba).
8. **Preguntas**: buscador que filtra en vivo, categorías con contador, respuestas en `<details>`, JSON-LD `FAQPage` generado del mismo contenido.
9. **Opiniones**: la sección no se renderiza si la lista del CMS está vacía (hoy lo está).
10. **Franja de datos**: solo valores calculados (años desde `fundacion`, número de productos y de servicios) y textos reales.
11. **Imágenes**: toda tarjeta o diapositiva sin imagen muestra el fondo gráfico de reemplazo con la misma proporción.
12. **CMS 1:1**: cada texto, lista e imagen nuevos del inicio se editan en Sveltia; los campos que dejan de usarse se borran del esquema, del JSON y de `config.yml`.
13. `npm run build` y `npm test` pasan. Verificación con navegador a 1366 y 375 px frente a `ref-seg-*.png`, Lighthouse móvil con accesibilidad 100.
